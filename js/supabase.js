import { SUPABASE_URL, SUPABASE_ANON_KEY, STORAGE_BUCKET } from "./config.js";

let supabaseClientPromise = null;

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

async function getClient() {
  if (!isSupabaseConfigured()) return null;
  if (!supabaseClientPromise) {
    supabaseClientPromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm")
      .then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_ANON_KEY));
  }
  return supabaseClientPromise;
}

/* -------------------- Categories -------------------- */
export async function fetchCategories() {
  const client = await getClient();
  if (!client) return [];

  const { data, error } = await client
    .from("categories")
    .select("*")
    .order("id", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createCategory(payload) {
  const client = await getClient();
  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("categories")
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateCategory(id, payload) {
  const client = await getClient();
  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("categories")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  const client = await getClient();
  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { error } = await client
    .from("categories")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

/* -------------------- Products (Public Read) -------------------- */
export async function fetchProducts() {
  const client = await getClient();
  if (!client) return [];

  const { data, error } = await client
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchProductById(id) {
  const client = await getClient();
  if (!client) return null;

  const { data, error } = await client
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

/* -------------------- Auth -------------------- */
export async function signInAdmin(username, password) {
  const client = await getClient();
  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const email = username.includes("@") ? username : `${username}@admin.local`;
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function getAdminSession() {
  const client = await getClient();
  if (!client) return null;

  const { data, error } = await client.auth.getSession();
  if (error) return null;
  return data.session;
}

export async function signOutAdmin() {
  const client = await getClient();
  if (!client) return;

  await client.auth.signOut();
}

/* -------------------- Products (Admin Write) -------------------- */
export async function createProduct(payload) {
  const client = await getClient();
  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("products")
    .insert([payload])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProduct(id, payload) {
  const client = await getClient();
  if (!client) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await client
    .from("products")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Convert a public URL belonging to this project's configured bucket into the
 * exact object path expected by Storage.remove(). Never pass a full URL to
 * remove(), and never accept URLs from another host/bucket.
 */
export function getProductImageStoragePath(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl.trim()) return null;

  try {
    const url = new URL(imageUrl);
    const projectOrigin = new URL(SUPABASE_URL).origin;
    const expectedPrefix = `/storage/v1/object/public/${STORAGE_BUCKET}/`;

    if (url.origin !== projectOrigin || !url.pathname.startsWith(expectedPrefix)) {
      return null;
    }

    const encodedPath = url.pathname.slice(expectedPrefix.length);
    const path = decodeURIComponent(encodedPath);
    if (!path || path.startsWith("/") || path.split("/").some((part) => part === "..")) {
      return null;
    }
    return path;
  } catch {
    return null;
  }
}

function uniqueStoragePaths(imageUrls) {
  return [...new Set(
    (Array.isArray(imageUrls) ? imageUrls : [])
      .map(getProductImageStoragePath)
      .filter(Boolean)
  )];
}

async function enqueueStorageCleanup(client, filePaths, reason, originalError) {
  const paths = [...new Set(filePaths)].filter(Boolean);
  if (paths.length === 0) return;

  const rows = paths.map((object_path) => ({
    bucket_id: STORAGE_BUCKET,
    object_path,
    reason: String(reason || "image cleanup").slice(0, 120),
    attempts: 0,
    last_error: String(originalError?.message || originalError || "Storage cleanup failed").slice(0, 1000)
  }));

  const { error } = await client
    .from("storage_cleanup_queue")
    .upsert(rows, { onConflict: "bucket_id,object_path" });

  if (error) {
    const queueError = new Error(
      `Storage cleanup failed and the retry queue could not save the affected paths. ` +
      `Apply the storage cleanup queue migration. Original error: ${originalError?.message || originalError}. ` +
      `Queue error: ${error.message}. Affected paths: ${paths.join(", ")}`
    );
    queueError.cause = error;
    queueError.filePaths = paths;
    throw queueError;
  }
}

/**
 * Delete image objects after the database has stopped referencing them.
 * Failed removals are recorded in storage_cleanup_queue for later retry.
 */
export async function cleanupProductImages(imageUrls, reason = "obsolete product images") {
  const client = await getClient();
  if (!client) throw new Error("Supabase is not configured.");

  const filePaths = uniqueStoragePaths(imageUrls);
  const unrecognizedCount = (Array.isArray(imageUrls) ? imageUrls.length : 0) -
    (Array.isArray(imageUrls) ? imageUrls.filter(getProductImageStoragePath).length : 0);

  if (filePaths.length === 0) {
    return { deleted: 0, queued: 0, skipped: unrecognizedCount, filePaths: [] };
  }

  const { error } = await client.storage.from(STORAGE_BUCKET).remove(filePaths);
  if (error) {
    await enqueueStorageCleanup(client, filePaths, reason, error);
    return { deleted: 0, queued: filePaths.length, skipped: unrecognizedCount, filePaths, error };
  }

  return { deleted: filePaths.length, queued: 0, skipped: unrecognizedCount, filePaths };
}

export async function deleteProduct(product) {
  const client = await getClient();
  if (!client) throw new Error("Supabase is not configured.");

  // Delete the database record first so a Storage failure cannot leave a
  // visible product whose images have already been removed.
  const { error: dbError } = await client
    .from("products")
    .delete()
    .eq("id", product.id);

  if (dbError) throw dbError;

  try {
    const cleanup = await cleanupProductImages(product.image_urls, "product deleted");
    return {
      deleted: true,
      cleanupPending: cleanup.queued > 0 || cleanup.skipped > 0,
      cleanup
    };
  } catch (cleanupError) {
    return {
      deleted: true,
      cleanupPending: true,
      cleanupError: cleanupError.message,
      cleanup: { deleted: 0, queued: 0, skipped: 0, filePaths: cleanupError.filePaths || [] }
    };
  }
}

/* -------------------- Storage Upload -------------------- */
export async function uploadProductImages(files) {
  const client = await getClient();
  if (!client) throw new Error("Supabase is not configured.");

  const selectedFiles = Array.from(files || []);
  if (selectedFiles.length === 0) return [];
  if (selectedFiles.length > 5) throw new Error("Maximum 5 product photos are allowed.");

  const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
  };
  const maxBytes = 2 * 1024 * 1024;

  for (const file of selectedFiles) {
    if (!allowedTypes[file.type]) {
      throw new Error(`Unsupported image type for "${file.name}". Use JPG, PNG, or WebP.`);
    }
    if (!Number.isFinite(file.size) || file.size <= 0 || file.size > maxBytes) {
      throw new Error(`"${file.name}" must be a non-empty image no larger than 2 MB.`);
    }
  }

  const uploadedPaths = [];
  const uploadedUrls = [];

  try {
    for (const file of selectedFiles) {
      const uuid = globalThis.crypto?.randomUUID
        ? globalThis.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}-${uploadedPaths.length}`;
      const filePath = `products/${uuid}.${allowedTypes[file.type]}`;

      const { error } = await client.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file, {
          contentType: file.type,
          cacheControl: "3600",
          upsert: false
        });

      if (error) throw error;

      uploadedPaths.push(filePath);
      const { data } = client.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);
      uploadedUrls.push(data.publicUrl);
    }

    return uploadedUrls;
  } catch (uploadError) {
    if (uploadedPaths.length > 0) {
      const { error: cleanupError } = await client.storage
        .from(STORAGE_BUCKET)
        .remove(uploadedPaths);

      if (cleanupError) {
        try {
          await enqueueStorageCleanup(client, uploadedPaths, "failed upload rollback", cleanupError);
        } catch (queueError) {
          uploadError.message += ` Cleanup also failed: ${queueError.message}`;
        }
      }
    }
    throw uploadError;
  }
}

/**
 * Retry previously failed Storage deletions. Requires the
 * storage_cleanup_queue migration to have been applied.
 */
export async function retryStorageCleanupQueue() {
  const client = await getClient();
  if (!client) throw new Error("Supabase is not configured.");

  const { data: pending, error: readError } = await client
    .from("storage_cleanup_queue")
    .select("id,bucket_id,object_path,attempts")
    .eq("bucket_id", STORAGE_BUCKET)
    .order("created_at", { ascending: true })
    .limit(100);

  if (readError) throw readError;
  if (!pending?.length) return { attempted: 0, deleted: 0, remaining: 0 };

  let deleted = 0;
  for (const item of pending) {
    const { error: removeError } = await client
      .storage
      .from(item.bucket_id)
      .remove([item.object_path]);

    if (!removeError) {
      const { error: queueDeleteError } = await client
        .from("storage_cleanup_queue")
        .delete()
        .eq("id", item.id);
      if (!queueDeleteError) deleted += 1;
      else {
        await client.from("storage_cleanup_queue")
          .update({
            attempts: Number(item.attempts || 0) + 1,
            last_error: `Object removed but queue row cleanup failed: ${queueDeleteError.message}`,
            updated_at: new Date().toISOString()
          })
          .eq("id", item.id);
      }
    } else {
      await client.from("storage_cleanup_queue")
        .update({
          attempts: Number(item.attempts || 0) + 1,
          last_error: String(removeError.message || "Storage deletion failed").slice(0, 1000),
          updated_at: new Date().toISOString()
        })
        .eq("id", item.id);
    }
  }

  const { count, error: countError } = await client
    .from("storage_cleanup_queue")
    .select("id", { count: "exact", head: true })
    .eq("bucket_id", STORAGE_BUCKET);

  if (countError) throw countError;
  return { attempted: pending.length, deleted, remaining: count || 0 };
}
