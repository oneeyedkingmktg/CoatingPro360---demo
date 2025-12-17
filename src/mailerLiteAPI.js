/**
 * mailerLiteAPI.js
 * -----------------------------------------------------------------------------
 * MailerLite v3 API bridge used by LeadsHome / LeadModal.
 * 
 * UPDATED: Fixed ZIP field to use z_i_p (MailerLite field name)
 * 
 * PUBLIC FUNCTIONS (exported):
 *   - syncLeadToMailerLite(lead)
 *   - getSubscribersByGroup(groupId, options?)
 *
 * Internal helpers:
 *   - getAuthHeaders()
 *   - apiFetch(path, init)
 *   - toProperDate(isoOrYmd)
 *   - ensureProperDates(fields)
 *   - parseName(fullName)
 *   - cleanFields(obj)
 *   - statusToGroupId(status)
 *   - normalizeLeadForSend(lead)
 * -----------------------------------------------------------------------------
 * LocalStorage keys expected:
 *   - ml_apiKey: string (MailerLite v3 API key)
 *   - ml_groups: JSON string of:
 *       {
 *         "lead": "<groupId>",
 *         "appointment_set": "<groupId>",
 *         "sold": "<groupId>",
 *         "not_sold": "<groupId>",
 *         "complete": "<groupId>"
 *       }
 */

 const BASE_URL = "https://connect.mailerlite.com/api";

 /* --------------------------------- Logging -------------------------------- */

 const LOG_PREFIX = "[MailerLite]";
 const log = (...args) => console.log(LOG_PREFIX, ...args);
 const warn = (...args) => console.warn(LOG_PREFIX, ...args);
 const errlog = (...args) => console.error(LOG_PREFIX, ...args);

 /* ------------------------------ Auth & Fetch ------------------------------ */

 /**
  * Returns v3 headers with bearer token pulled from localStorage.
  * Throws if missing.
  */
 function getAuthHeaders() {
   const apiKey = localStorage.getItem("ml_apiKey");
   if (!apiKey) {
     throw new Error("MailerLite API key not found in localStorage (ml_apiKey).");
   }
   return {
     "Content-Type": "application/json",
     Authorization: `Bearer ${apiKey}`,
   };
 }

 /**
  * Wrapper around fetch that always uses BASE_URL and robust error parsing.
  * Returns parsed JSON or throws an Error with parsed API message.
  */
 async function apiFetch(path, init = {}) {
   const url = `${BASE_URL}${path}`;
   const headers = { ...getAuthHeaders(), ...(init.headers || {}) };

   const res = await fetch(url, { ...init, headers });
   let data = null;

   try {
     data = await res.json();
   } catch {
     // if no JSON, keep data as null; still may be an error
   }

   if (!res.ok) {
     const msg =
       data?.message ||
       data?.error ||
       data?.errors?.map?.((e) => e.message)?.join?.("; ") ||
       `HTTP ${res.status}`;
     errlog("API Error:", { path, status: res.status, data });
     throw new Error(`MailerLite error ${res.status}: ${msg}`);
   }

   return data;
 }

 /* ------------------------------ Date Helpers ------------------------------ */

 /**
  * Convert a date (ISO or yyyy-mm-dd) into a "Proper" long date:
  *   "November 15, 2025"
  * If invalid or empty, returns "".
  */
 function toProperDate(value) {
   if (!value) return "";
   let d = value;

   // If it's a yyyy-mm-dd string, make it ISO-compatible at UTC midnight
   if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
     d = `${value}T00:00:00.000Z`;
   }

   const date = new Date(d);
   if (isNaN(date)) return "";

   const formatter = new Intl.DateTimeFormat("en-US", {
     month: "long",
     day: "numeric",
     year: "numeric",
   });
   return formatter.format(date);
 }

 /**
  * Given an object with date fields { added, appt_date, install_date },
  * append *_proper fields when source has a non-empty, valid date.
  * (We DO NOT invent proper fields if there is no original value.)
  */
 function ensureProperDates(fields) {
   const out = { ...fields };

   const map = [
     ["added", "added_proper"],
     ["appt_date", "appt_date_proper"],
     ["install_date", "install_date_proper"],
   ];

   for (const [src, dest] of map) {
     if (out[src]) {
       const proper = toProperDate(out[src]);
       if (proper) out[dest] = proper;
     }
   }

   return out;
 }

 /* ------------------------------ Data Helpers ------------------------------ */

 /**
  * Parse a full name into first/last. Falls back gracefully.
  */
 function parseName(fullName) {
   if (!fullName) return { first_name: "", last_name: "" };
   const parts = fullName.trim().split(/\s+/);
   const first_name = parts.shift() || "";
   const last_name = parts.join(" ");
   return { first_name, last_name };
 }

 /**
  * Remove undefined, null, or "" keys. Leaves 0 and false intact.
  */
 function cleanFields(obj) {
   const out = {};
   for (const [k, v] of Object.entries(obj || {})) {
     if (v !== undefined && v !== null && v !== "") {
       out[k] = v;
     }
   }
   return out;
 }

 /**
  * Map app status to group id via localStorage ml_groups.
  * Falls back to 'lead'.
  */
 function statusToGroupId(statusRaw) {
   const groups = JSON.parse(localStorage.getItem("ml_groups") || "{}");
   if (!groups || typeof groups !== "object") return null;

   const key = (statusRaw || "Lead").toLowerCase().replace(/\s+/g, "_");
   return groups[key] || groups.lead || null;
 }

 /**
  * Normalize a lead object into the MailerLite v3 POST /subscribers body.
  * - Adds/cleans custom fields
  * - Adds *_proper date fields when source present
  * - Skips empty dates (prevents overwriting with blanks)
  * - Ensures we always send an email (placeholder if needed)
  * - Uses z_i_p for ZIP code (MailerLite field name)
  */
 function normalizeLeadForSend(lead) {
   const { first_name, last_name } = parseName(lead?.name);

   // Only include date keys if non-empty
   const dateFields = {};
   if (lead?.added) dateFields.added = lead.added;
   if (lead?.apptDate) dateFields.appt_date = lead.apptDate;
   if (lead?.apptTime) dateFields.appt_time = lead.apptTime;
   if (lead?.installDate) dateFields.install_date = lead.installDate;

   // Prepare fields
   // IMPORTANT: MailerLite uses z_i_p (not zip) as the field name
   let fields = {
     name: lead?.name,
     first_name,
     last_name,
     phone: lead?.phone,
     address: lead?.address,
     city: lead?.city,
     state: lead?.state,
     z_i_p: lead?.zip,  // MailerLite field name is z_i_p
     project_type: lead?.projectType,
    buyer_type: lead?.buyerType,
    company_name: lead?.companyName,
     contract_price: lead?.contractPrice,
    not_sold_reason: lead?.notSoldReason,
     preferred_contact: lead?.preferredContact,
     notes: lead?.notes,
     status: lead?.status,
     lead_source: lead?.leadSource,
     install_tentative: lead?.installTentative ? "true" : "false",
     ...dateFields,
   };

   // Remove empties and append *_proper dates
   fields = ensureProperDates(cleanFields(fields));

   // Ensure email present (MailerLite requires it). If missing, use placeholder based on phone.
   let email = (lead?.email || "").trim();
   if (!email) {
     // Use phone number to create unique placeholder email
     const cleanPhone = (lead?.phone || "").replace(/[^\d]/g, "");
     email = cleanPhone ? `${cleanPhone}@noemail.com` : `contact_${Date.now()}@noemail.com`;
   }

   // Determine target group by status
   const groupId = statusToGroupId(lead?.status);
   if (!groupId) {
     throw new Error(
       "Group ID not configured for this status. Check Settings → Group IDs."
     );
   }

   return {
     email,
     fields,
     groups: [groupId],
   };
 }

 /* --------------------------- Public: Sync One Lead ------------------------ */

 /**
  * Create or update a subscriber in MailerLite.
  * v3 behavior: POST /subscribers either creates a new subscriber, or
  * updates by email if it already exists (idempotent by email).
  *
  * @param {Object} lead - Your app lead object.
  * @returns {Promise<Object>} - MailerLite API response JSON.
  */
 async function syncLeadToMailerLite(lead) {
   try {
     const body = normalizeLeadForSend(lead);
     log("Sync lead →", body);

     const data = await apiFetch("/subscribers", {
       method: "POST",
       body: JSON.stringify(body),
     });

     log("Sync success ←", data);
     return data;
   } catch (e) {
     errlog("Sync failed:", e.message);
     throw e;
   }
 }

 /* ------------------------- Public: Fetch Group Members -------------------- */

 /**
  * Fetch subscribers for a group.
  * NOTE: Defaults to MailerLite pagination (use options to control).
  *
  * @param {string} groupId
  * @param {Object} [options]
  *   @param {number} [options.limit] - Page size (default 100)
  *   @param {number} [options.page]  - Page number (1-based)
  *   @param {boolean} [options.allPages] - If true, auto-paginates and returns a combined array in data[]
  *
  * @returns {Promise<Object>} - MailerLite response:
  *   {
  *     data: [ ...subscribers ],
  *     links: {...},
  *     meta: { total, per_page, current_page, ... }
  *   }
  */
 async function getSubscribersByGroup(groupId, options = {}) {
   if (!groupId) throw new Error("getSubscribersByGroup: groupId is required.");

   const limit = Number(options.limit) || 100;
   const page = Number(options.page) || 1;
   const allPages = !!options.allPages;

   // single page fetch
   const fetchPage = async (p) =>
     apiFetch(`/groups/${groupId}/subscribers?limit=${limit}&page=${p}`);

   if (!allPages) {
     const pageData = await fetchPage(page);
     log(`Fetched group page ${page}/${pageData?.meta?.last_page || "?"}`);
     return pageData;
   }

   // multi-page (aggregate) fetch
   const first = await fetchPage(page);
   const totalPages = Number(first?.meta?.last_page || 1);
   const combined = Array.isArray(first?.data) ? [...first.data] : [];

   if (totalPages > 1) {
     for (let p = page + 1; p <= totalPages; p++) {
       const next = await fetchPage(p);
       if (Array.isArray(next?.data)) combined.push(...next.data);
     }
   }

   const merged = {
     data: combined,
     links: first?.links || {},
     meta: {
       ...(first?.meta || {}),
       current_page: 1,
       last_page: 1,
       total: combined.length,
       per_page: combined.length,
     },
   };

   log(`Fetched group (all pages): ${combined.length} subscribers`);
   return merged;
 }

 /**
  * Delete a subscriber from MailerLite.
  * 
  * @param {string} subscriberId - The MailerLite subscriber ID
  * @returns {Promise<boolean>} - Returns true if successful
  */
 async function deleteSubscriber(subscriberId) {
   if (!subscriberId) {
     throw new Error("deleteSubscriber: subscriberId is required.");
   }

   try {
     log(`Deleting subscriber: ${subscriberId}`);
     await apiFetch(`/subscribers/${subscriberId}`, {
       method: "DELETE"
     });
     log(`✅ Subscriber deleted: ${subscriberId}`);
     return true;
   } catch (err) {
     errlog(`Failed to delete subscriber ${subscriberId}:`, err);
     throw err;
   }
 }

/* --------------------------------- Exports -------------------------------- */

export { syncLeadToMailerLite, getSubscribersByGroup, deleteSubscriber };