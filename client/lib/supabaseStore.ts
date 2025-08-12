import React from "react";
import { supabase, type Database, testSupabaseConnection } from "./supabase";
import { RealtimeChannel } from "@supabase/supabase-js";
import { ensureClientAddressColumn } from "./fixClientAddress";
import {
  ensureRequiredColumns,
  handleMissingColumnError,
} from "./ensureDbSchema";
import { runDiagnostics } from "./connectivityDiagnostics";
import {
  checkSupabaseConnectivity,
  logConnectivityResult,
} from "./simpleConnectivityCheck";
import { connectivityHandler } from "./connectivityHandler";

// Re-export types for compatibility
export type Case = Database["public"]["Tables"]["cases"]["Row"];
export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type CalendarEvent =
  Database["public"]["Tables"]["calendar_events"]["Row"];
export type Document = Database["public"]["Tables"]["documents"]["Row"];
export type UserActivity = Database["public"]["Tables"]["user_activity"]["Row"];

// Team Members
export const TEAM_MEMBERS = [
  "Claire",
  "Brad",
  "Kyana",
  "Adrianna",
  "Itzel",
  "Cole",
  "Isi",
  "Grant",
];

// Database connectivity test
export async function testDatabaseConnectivity() {
  try {
    console.log("🔍 Testing database connectivity...");

    // Test basic connection
    const { data: cases, error: casesError } = await supabase
      .from("cases")
      .select("id")
      .limit(1);

    console.log(
      "📋 Cases table test:",
      casesError ? "❌ FAILED" : "✅ SUCCESS",
    );
    if (casesError) console.error("Cases error:", casesError);

    // Test tasks table
    const { data: tasks, error: tasksError } = await supabase
      .from("tasks")
      .select("id")
      .limit(1);

    console.log(
      "📋 Tasks table test:",
      tasksError ? "❌ FAILED" : "�� SUCCESS",
    );
    if (tasksError) console.error("Tasks error:", tasksError);

    // Test documents table
    const { data: docs, error: docsError } = await supabase
      .from("documents")
      .select("id")
      .limit(1);

    console.log(
      "📋 Documents table test:",
      docsError ? "❌ FAILED" : "✅ SUCCESS",
    );
    if (docsError) console.error("Documents error:", docsError);

    return {
      cases: !casesError,
      tasks: !tasksError,
      documents: !docsError,
    };
  } catch (error) {
    console.error("❌ Database connectivity test failed:", {
      message: error instanceof Error ? error.message : String(error),
      type: error?.constructor?.name || "Unknown",
    });
    return { cases: false, tasks: false, documents: false };
  }
}

export class SupabaseStore {
  private channels: RealtimeChannel[] = [];
  private currentUser = "Claire H. Kim"; // In a real app, this would come from auth

  // Helper function to convert frontend camelCase to Supabase snake_case
  private convertCaseToSupabaseFormat(caseData: any): any {
    const converted: any = {};

    // Field mappings from camelCase to snake_case
    const fieldMappings = {
      clientId: "client_id",
      clientName: "client_name",
      clientAddress: "client_address", // Add client address mapping
      clientEmail: "client_email", // Add client email mapping
      clientPhone: "client_phone", // Add client phone mapping
      clientDateOfBirth: "client_date_of_birth", // Add client date of birth mapping
      clientNotes: "client_notes", // Add client notes mapping
      emergencyContact: "emergency_contact", // Add emergency contact mapping
      preferredLanguage: "preferred_language", // Add preferred language mapping
      caseTitle: "case_title",
      caseNumber: "case_number", // Re-added - now exists in database schema
      createdDate: "created_date",
      lastActivity: "last_activity",
      assignedAttorney: "assigned_attorney",
      convictionDate: "conviction_date",
      courtName: "court_name",
      idocNumber: "idoc_number",
      expectedRelease: "expected_release",
      eligibilityStatus: "eligibility_status",
      retainerAmount: "retainer_amount",
      hourlyRate: "hourly_rate",
      timeLogged: "time_logged",
      totalBilled: "total_billed",
      outstandingBalance: "outstanding_balance",
      clientTier: "client_tier",
      satisfactionScore: "satisfaction_score",
      referralSource: "referral_source",
      nextHearing: "next_hearing",
      contacts: "contacts", // Add contacts field mapping
      updatedAt: "updated_at",
      updatedBy: "updated_by",
    };

    for (const [key, value] of Object.entries(caseData)) {
      const supabaseKey = fieldMappings[key] || key;
      converted[supabaseKey] = value;
    }

    return converted;
  }

  // Helper function to convert Supabase snake_case to frontend camelCase
  private convertSupabaseCaseToFrontendFormat(supabaseCase: any): any {
    if (!supabaseCase) return null;

    console.log("🔄 Converting raw database case:", supabaseCase);

    const converted: any = {};

    // Field mappings from snake_case to camelCase
    const fieldMappings = {
      client_id: "clientId",
      client_name: "clientName",
      client_address: "clientAddress", // Add client address reverse mapping
      client_email: "clientEmail", // Add client email reverse mapping
      client_phone: "clientPhone", // Add client phone reverse mapping
      client_date_of_birth: "clientDateOfBirth", // Add client date of birth reverse mapping
      client_notes: "clientNotes", // Add client notes reverse mapping
      emergency_contact: "emergencyContact", // Add emergency contact reverse mapping
      preferred_language: "preferredLanguage", // Add preferred language reverse mapping
      case_title: "caseTitle",
      case_number: "caseNumber", // Re-added - now exists in database schema
      created_date: "createdDate",
      last_activity: "lastActivity",
      assigned_attorney: "assignedAttorney",
      conviction_date: "convictionDate",
      court_name: "courtName",
      idoc_number: "idocNumber",
      expected_release: "expectedRelease",
      eligibility_status: "eligibilityStatus",
      retainer_amount: "retainerAmount",
      hourly_rate: "hourlyRate",
      time_logged: "timeLogged",
      total_billed: "totalBilled",
      outstanding_balance: "outstandingBalance",
      client_tier: "clientTier",
      satisfaction_score: "satisfactionScore",
      referral_source: "referralSource",
      next_hearing: "nextHearing",
      next_step: "nextStep",
      contacts: "contacts", // Add contacts field mapping
      updated_at: "updatedAt",
      updated_by: "updatedBy",
    };

    for (const [key, value] of Object.entries(supabaseCase)) {
      const frontendKey = fieldMappings[key] || key;
      converted[frontendKey] = value;
    }

    console.log("🔄 Converted case result:", converted);
    return converted;
  }

  // Helper function to convert frontend camelCase to Supabase snake_case for clients
  private convertClientToSupabaseFormat(clientData: any): any {
    const converted: any = {};

    const fieldMappings = {
      firstName: "first_name",
      lastName: "last_name",
      fullName: "full_name",
      dateOfBirth: "date_of_birth",
      emergencyContactName: "emergency_contact_name",
      emergencyContactPhone: "emergency_contact_phone",
      emergencyContactRelationship: "emergency_contact_relationship",
      clientType: "client_type",
      assignedAttorney: "assigned_attorney",
      totalCases: "total_cases",
      totalBilled: "total_billed",
      outstandingBalance: "outstanding_balance",
      lastContact: "last_contact",
      createdDate: "created_date",
      updatedAt: "updated_at",
      updatedBy: "updated_by",
    };

    for (const [key, value] of Object.entries(clientData)) {
      const supabaseKey = fieldMappings[key] || key;
      converted[supabaseKey] = value;
    }

    return converted;
  }

  // Helper function to convert frontend camelCase to Supabase snake_case for tasks
  private convertTaskToSupabaseFormat(taskData: any): any {
    const converted: any = {};

    const fieldMappings = {
      assignedTo: "assigned_to",
      createdBy: "created_by",
      caseId: "case_id",
      clientId: "client_id",
      dueDate: "due_date",
      completedDate: "completed_date",
      estimatedHours: "estimated_hours",
      actualHours: "actual_hours",
      createdDate: "created_date",
      lastUpdated: "last_updated",
      updatedBy: "updated_by",
    };

    for (const [key, value] of Object.entries(taskData)) {
      const supabaseKey = fieldMappings[key] || key;
      converted[supabaseKey] = value;
    }

    return converted;
  }

  // Helper function to convert frontend camelCase to Supabase snake_case for calendar events
  private convertEventToSupabaseFormat(eventData: any): any {
    const converted: any = {};

    const fieldMappings = {
      startDate: "start_date",
      endDate: "end_date",
      isAllDay: "is_all_day",
      eventType: "type",
      caseId: "case_id",
      clientId: "client_id",
      createdBy: "created_by",
      createdDate: "created_date",
      updatedAt: "updated_at",
      updatedBy: "updated_by",
    };

    // Map frontend event types to database-compatible values
    const typeValueMappings = {
      hearing: "court-date",
      call: "meeting",
      video: "meeting",
      task: "other",
    };

    for (const [key, value] of Object.entries(eventData)) {
      const supabaseKey = fieldMappings[key] || key;
      let convertedValue = value;

      // Convert type values to database-compatible ones
      if (supabaseKey === "type" && typeof value === "string") {
        convertedValue = typeValueMappings[value] || value;
      }

      converted[supabaseKey] = convertedValue;
    }

    return converted;
  }

  // Helper function to convert frontend camelCase to Supabase snake_case for documents
  private convertDocumentToSupabaseFormat(documentData: any): any {
    const converted: any = {};

    const fieldMappings = {
      fileName: "file_name",
      fileSize: "file_size",
      mimeType: "mime_type",
      caseId: "case_id",
      clientId: "client_id",
      uploadedBy: "uploaded_by",
      uploadedDate: "uploaded_date",
      lastModified: "last_modified",
      isConfidential: "is_confidential",
      fileUrl: "file_url",
      updatedBy: "updated_by",
    };

    for (const [key, value] of Object.entries(documentData)) {
      const supabaseKey = fieldMappings[key] || key;
      converted[supabaseKey] = value;
    }

    return converted;
  }

  // Listeners for real-time updates
  private caseListeners: ((cases: Case[]) => void)[] = [];
  private clientListeners: ((clients: Client[]) => void)[] = [];
  private taskListeners: ((tasks: Task[]) => void)[] = [];
  private eventListeners: ((events: CalendarEvent[]) => void)[] = [];
  private documentListeners: ((documents: Document[]) => void)[] = [];
  private activityListeners: ((activities: UserActivity[]) => void)[] = [];

  constructor() {
    this.setupRealtimeSubscriptions();
    // Run a quick connectivity check
    this.checkConnectivity();
  }

  private async checkConnectivity() {
    try {
      const result = await checkSupabaseConnectivity();
      if (!result.success) {
        console.warn("⚠️ Supabase connectivity issue detected at startup:");
        logConnectivityResult(result);
      }
    } catch (error) {
      console.warn("⚠️ Could not test connectivity at startup:", error.message);
    }
  }

  private setupRealtimeSubscriptions() {
    // Subscribe to all table changes for real-time updates
    const tablesConfig = [
      { table: "cases", listeners: this.caseListeners },
      { table: "clients", listeners: this.clientListeners },
      { table: "tasks", listeners: this.taskListeners },
      { table: "calendar_events", listeners: this.eventListeners },
      { table: "documents", listeners: this.documentListeners },
      { table: "user_activity", listeners: this.activityListeners },
    ];

    tablesConfig.forEach(({ table, listeners }) => {
      const channel = supabase
        .channel(`realtime:${table}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table },
          (payload) => {
            console.log(`Real-time update for ${table}:`, payload);
            this.handleRealtimeChange(table, payload);
          },
        )
        .subscribe();

      this.channels.push(channel);
    });
  }

  private async handleRealtimeChange(table: string, payload: any) {
    // Refresh data and notify listeners when real-time changes occur
    switch (table) {
      case "cases":
        const cases = await this.getCases();
        this.caseListeners.forEach((listener) => listener(cases));
        break;
      case "clients":
        const clients = await this.getClients();
        this.clientListeners.forEach((listener) => listener(clients));
        break;
      case "tasks":
        const tasks = await this.getTasks();
        this.taskListeners.forEach((listener) => listener(tasks));
        break;
      case "calendar_events":
        const events = await this.getEvents();
        this.eventListeners.forEach((listener) => listener(events));
        break;
      case "documents":
        const documents = await this.getDocuments();
        this.documentListeners.forEach((listener) => listener(documents));
        break;
      case "user_activity":
        const activities = await this.getUserActivity();
        this.activityListeners.forEach((listener) => listener(activities));
        break;
    }
  }

  private async logActivity(
    action: string,
    entityType: UserActivity["entity_type"],
    entityId: string,
    details?: any,
  ) {
    try {
      await supabase.from("user_activity").insert({
        user_name: this.currentUser,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details,
      });
    } catch (error) {
      const errorMsg =
        typeof error === "object"
          ? error?.message || JSON.stringify(error)
          : String(error);
      console.error("Failed to log activity:", errorMsg);
    }
  }

  // Cases
  async getCases(): Promise<Case[]> {
    try {
      console.log("🔍 Attempting to fetch cases from Supabase...");
      const { data, error } = await supabase
        .from("cases")
        .select("*")
        .order("created_date", { ascending: false });

      if (error) {
        const errorMsg =
          error?.message ||
          (typeof error === "object" ? JSON.stringify(error) : String(error));
        console.error("❌ Supabase error fetching cases:", errorMsg);
        console.error("Error details:", {
          message: error?.message || "N/A",
          details: error?.details || "N/A",
          hint: error?.hint || "N/A",
          code: error?.code || "N/A",
          type: error?.constructor?.name || "Unknown",
        });
        throw new Error(`Failed to fetch cases: ${errorMsg}`);
      }

      console.log("✅ Successfully fetched cases:", data?.length || 0);

      // Convert each case from snake_case to camelCase
      const convertedCases = (data || []).map((caseData) =>
        this.convertSupabaseCaseToFrontendFormat(caseData),
      );

      return convertedCases;
    } catch (error) {
      const errorMsg = connectivityHandler.getSafeErrorMessage(error);
      console.error("❌ Network/Connection error fetching cases:", errorMsg);

      if (
        error instanceof TypeError &&
        error.message.includes("Failed to fetch")
      ) {
        console.error("🚨 CONNECTIVITY ISSUE DETECTED");
        // Let connectivity handler manage this
        throw new Error(
          "Network connectivity failed - please check your connection",
        );
      }

      throw error;
    }
  }

  async getCasesByType(type: Case["type"]): Promise<Case[]> {
    const { data, error } = await supabase
      .from("cases")
      .select("*")
      .eq("type", type)
      .order("created_date", { ascending: false });

    if (error) {
      const errorMsg =
        typeof error === "object"
          ? error.message || JSON.stringify(error)
          : String(error);
      console.error("Error fetching cases by type:", errorMsg);
      return [];
    }
    return data || [];
  }

  async getCase(id: string): Promise<Case | null> {
    const { data, error } = await supabase
      .from("cases")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      const errorMsg =
        typeof error === "object"
          ? error.message || JSON.stringify(error)
          : String(error);
      console.error("Error fetching case:", errorMsg);
      return null;
    }

    return this.convertSupabaseCaseToFrontendFormat(data);
  }

  async addCase(
    caseData: any, // Accept both camelCase and snake_case formats
  ): Promise<Case | null> {
    // Convert camelCase properties to snake_case for Supabase
    const supabaseCaseData = {
      client_id: caseData.clientId || caseData.client_id,
      client_name: caseData.clientName || caseData.client_name,
      case_title: caseData.caseTitle || caseData.case_title,
      type: caseData.type,
      status: caseData.status,
      priority: caseData.priority,
      assigned_attorney:
        caseData.assignedAttorney || caseData.assigned_attorney,
      description: caseData.description,
      charges: caseData.charges,
      conviction_date: caseData.convictionDate || caseData.conviction_date,
      sentence: caseData.sentence,
      jurisdiction: caseData.jurisdiction,
      court_name: caseData.courtName || caseData.court_name,
      idoc_number: caseData.idocNumber || caseData.idoc_number,
      facility: caseData.facility,
      expected_release: caseData.expectedRelease || caseData.expected_release,
      eligibility_status:
        caseData.eligibilityStatus || caseData.eligibility_status,
      retainer_amount: caseData.retainerAmount || caseData.retainer_amount,
      hourly_rate: caseData.hourlyRate || caseData.hourly_rate,
      time_logged: caseData.timeLogged || caseData.time_logged,
      total_billed: caseData.totalBilled || caseData.total_billed,
      outstanding_balance:
        caseData.outstandingBalance || caseData.outstanding_balance,
      client_tier: caseData.clientTier || caseData.client_tier,
      satisfaction_score:
        caseData.satisfactionScore || caseData.satisfaction_score,
      referral_source: caseData.referralSource || caseData.referral_source,
      documents: caseData.documents || 0,
      communications: caseData.communications || 0,
      next_hearing: caseData.nextHearing || caseData.next_hearing,
      deadline: caseData.deadline,
      tags: caseData.tags,
      created_date: new Date().toISOString().split("T")[0],
      last_activity: new Date().toISOString().split("T")[0],
      updated_by: this.currentUser,
    };

    const { data, error } = await supabase
      .from("cases")
      .insert(supabaseCaseData)
      .select()
      .single();

    if (error) {
      const errorMsg =
        typeof error === "object"
          ? error.message || JSON.stringify(error)
          : String(error);
      console.error("Error adding case:", errorMsg);
      return null;
    }

    await this.logActivity("created", "case", data.id, {
      title: data.case_title,
    });
    return data;
  }

  async updateCase(
    id: string,
    updates: any, // Accept camelCase from frontend
  ): Promise<Case | null> {
    // Convert camelCase to snake_case for Supabase
    const supabaseUpdates = this.convertCaseToSupabaseFormat(updates);

    // Special handling for client_address field
    if (supabaseUpdates.client_address !== undefined) {
      console.log("🔍 Updating case with client_address field...");

      // Check if the column exists
      const columnExists = await ensureClientAddressColumn();
      if (!columnExists) {
        console.warn(
          "⚠️ client_address column doesn't exist, removing from update",
        );
        console.warn(
          "📋 To enable client address editing, add this column to your database:",
        );
        console.warn(
          "   ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_address TEXT;",
        );
        // Remove the field from updates so the rest of the update can proceed
        delete supabaseUpdates.client_address;
        console.log("📝 Continuing update without client_address field");
      }
    }

    // Special handling for client_email field
    if (supabaseUpdates.client_email !== undefined) {
      console.log("🔍 Updating case with client_email field...");

      // Test if the column exists by trying a dummy select
      try {
        const { error: emailColumnError } = await supabase
          .from("cases")
          .select("client_email")
          .limit(1);

        if (
          emailColumnError?.message?.includes("client_email does not exist")
        ) {
          console.warn(
            "⚠️ client_email column doesn't exist, removing from update",
          );
          console.warn(
            "📋 To enable client email editing, add this column to your database:",
          );
          console.warn(
            "   ALTER TABLE cases ADD COLUMN IF NOT EXISTS client_email TEXT;",
          );
          // Remove the field from updates so the rest of the update can proceed
          delete supabaseUpdates.client_email;
          console.log("📝 Continuing update without client_email field");
        }
      } catch (emailColumnError) {
        // If there's any error checking the column, just remove it to be safe
        console.warn(
          "⚠️ Cannot verify client_email column, removing from update",
        );
        delete supabaseUpdates.client_email;
      }
    }

    // Check all client contact fields and remove if columns don't exist
    const clientFields = [
      { field: "client_phone", sqlType: "TEXT" },
      { field: "client_date_of_birth", sqlType: "DATE" },
      { field: "client_notes", sqlType: "TEXT" },
      { field: "emergency_contact", sqlType: "TEXT" },
      { field: "preferred_language", sqlType: "TEXT" },
    ];

    let removedFields = [];

    for (const { field, sqlType } of clientFields) {
      if (supabaseUpdates[field] !== undefined) {
        try {
          const { error: columnError } = await supabase
            .from("cases")
            .select(field)
            .limit(1);

          if (columnError?.message?.includes(`${field} does not exist`)) {
            console.error(`🚨 CONTACT FIELD NOT SAVED: ${field}`);
            console.error(`❌ Database column missing: ${field}`);
            console.error(`🔧 TO FIX: Run this SQL in Supabase:`);
            console.error(
              `   ALTER TABLE cases ADD COLUMN IF NOT EXISTS ${field} ${sqlType};`,
            );
            console.error(
              `📋 See CONTACT_FIELDS_SETUP.md for complete instructions`,
            );
            delete supabaseUpdates[field];
            removedFields.push(field);
          }
        } catch (error) {
          console.error(`🚨 CONTACT FIELD NOT SAVED: ${field}`);
          console.error(
            `❌ Cannot verify column exists, field removed from update`,
          );
          console.error(
            `🔧 TO FIX: Run SQL to add missing columns (see CONTACT_FIELDS_SETUP.md)`,
          );
          delete supabaseUpdates[field];
          removedFields.push(field);
        }
      }
    }

    // Alert user if contact fields were removed
    if (removedFields.length > 0) {
      console.error(`🚨 CONTACT INFORMATION NOT SAVED!`);
      console.error(
        `❌ These fields were removed due to missing database columns:`,
      );
      console.error(`   ${removedFields.join(", ")}`);
      console.error(
        `🔧 TO FIX: Add the missing columns by running the SQL in CONTACT_FIELDS_SETUP.md`,
      );
      console.error(
        `📋 After adding columns, contact information will save properly`,
      );
    }

    const { data, error } = await supabase
      .from("cases")
      .update({
        ...supabaseUpdates,
        last_activity: new Date().toISOString().split("T")[0],
        updated_at: new Date().toISOString(),
        updated_by: this.currentUser,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating case:", {
        message: error?.message || "N/A",
        details: error?.details || "N/A",
        hint: error?.hint || "N/A",
        code: error?.code || "N/A",
        type: error?.constructor?.name || "Unknown",
      });
      console.error("Failed updates object:", supabaseUpdates);

      // Handle missing column error with helpful message
      const errorMessage = handleMissingColumnError(error);
      throw new Error(`Case update failed: ${errorMessage}`);
    }

    await this.logActivity("updated", "case", id, updates);

    // Convert snake_case back to camelCase for frontend
    return this.convertSupabaseCaseToFrontendFormat(data);
  }

  async deleteCase(id: string): Promise<boolean> {
    try {
      return await connectivityHandler.withRetry(async () => {
        console.log("🗑️ Deleting case:", id);

        const { error } = await supabase.from("cases").delete().eq("id", id);

        if (error) {
          console.error("❌ Error deleting case:", error);
          throw new Error(`Case deletion failed: ${error.message}`);
        }

        console.log("✅ Case deleted successfully");
        await this.logActivity("deleted", "case", id);
        return true;
      }, "deleteCase");
    } catch (error) {
      console.error("❌ DeleteCase operation failed:", error);
      throw error;
    }
  }

  // Clients
  async getClients(): Promise<Client[]> {
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("created_date", { ascending: false });

    if (error) {
      const errorMsg =
        error?.message ||
        (typeof error === "object" ? JSON.stringify(error) : String(error));
      console.error("Error fetching clients:", errorMsg);
      console.error("Error details:", {
        message: error?.message || "N/A",
        details: error?.details || "N/A",
        hint: error?.hint || "N/A",
        code: error?.code || "N/A",
        type: error?.constructor?.name || "Unknown",
      });
      return [];
    }

    // Convert all clients to frontend format
    return (data || []).map((client) => ({
      ...client,
      firstName: client.first_name,
      lastName: client.last_name,
      fullName: client.full_name,
      dateOfBirth: client.date_of_birth,
      clientType: client.client_type,
      assignedAttorney: client.assigned_attorney,
      totalCases: client.total_cases,
      totalBilled: client.total_billed,
      outstandingBalance: client.outstanding_balance,
      lastContact: client.last_contact,
      createdDate: client.created_date,
      updatedAt: client.updated_at,
      updatedBy: client.updated_by,
    }));
  }

  async getClient(id: string): Promise<Client | null> {
    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching client:", {
        message: error?.message || "N/A",
        details: error?.details || "N/A",
        code: error?.code || "N/A",
        type: error?.constructor?.name || "Unknown",
      });
      return null;
    }

    if (!data) {
      return null;
    }

    // Convert database format (snake_case) to frontend format (camelCase)
    const client: Client = {
      id: data.id,
      firstName: data.first_name || "",
      lastName: data.last_name || "",
      fullName: data.full_name || "",
      email: data.email || "",
      phone: data.phone || "",
      addressStreet: data.address_street || "",
      addressCity: data.address_city || "",
      addressState: data.address_state || "",
      addressZip: data.address_zip || "",
      dateOfBirth: data.date_of_birth || "",
      emergencyContactName: data.emergency_contact_name || "",
      emergencyContactPhone: data.emergency_contact_phone || "",
      emergencyContactRelationship: data.emergency_contact_relationship || "",
      status: data.status || "active",
      clientType: data.client_type || "individual",
      source: data.source || "",
      assignedAttorney: data.assigned_attorney || "",
      totalCases: data.total_cases || 0,
      totalBilled: data.total_billed || 0,
      outstandingBalance: data.outstanding_balance || 0,
      lastContact: data.last_contact || "",
      createdDate: data.created_date || "",
      notes: data.notes || "",
      updatedAt: data.updated_at || "",
      updatedBy: data.updated_by || "",
    };

    console.log("🔍 Client data converted:", {
      id: client.id,
      firstName: client.firstName,
      lastName: client.lastName,
      fullName: client.fullName,
      email: client.email,
    });

    return client;
  }

  async addClient(
    clientData: any, // Accept both camelCase and snake_case formats
  ): Promise<Client | null> {
    // Convert camelCase properties to snake_case for Supabase
    const supabaseClientData = {
      first_name: clientData.firstName || clientData.first_name,
      last_name: clientData.lastName || clientData.last_name,
      full_name:
        clientData.fullName ||
        clientData.full_name ||
        `${clientData.firstName || clientData.first_name} ${clientData.lastName || clientData.last_name}`,
      email: clientData.email,
      phone: clientData.phone,
      address_street: clientData.address?.street || clientData.address_street,
      address_city: clientData.address?.city || clientData.address_city,
      address_state: clientData.address?.state || clientData.address_state,
      address_zip: clientData.address?.zipCode || clientData.address_zip,
      date_of_birth: clientData.dateOfBirth || clientData.date_of_birth,
      emergency_contact_name:
        clientData.emergencyContact?.name || clientData.emergency_contact_name,
      emergency_contact_phone:
        clientData.emergencyContact?.phone ||
        clientData.emergency_contact_phone,
      emergency_contact_relationship:
        clientData.emergencyContact?.relationship ||
        clientData.emergency_contact_relationship,
      status: clientData.status,
      client_type: clientData.clientType || clientData.client_type,
      source: clientData.source,
      assigned_attorney:
        clientData.assignedAttorney || clientData.assigned_attorney,
      total_cases: clientData.totalCases || clientData.total_cases || 0,
      total_billed: clientData.totalBilled || clientData.total_billed || 0,
      outstanding_balance:
        clientData.outstandingBalance || clientData.outstanding_balance || 0,
      last_contact: clientData.lastContact || clientData.last_contact,
      notes: clientData.notes,
      created_date: new Date().toISOString().split("T")[0],
      updated_by: this.currentUser,
    };

    const { data, error } = await supabase
      .from("clients")
      .insert(supabaseClientData)
      .select()
      .single();

    if (error) {
      console.error("❌ Error adding client:", error);
      console.error("❌ Failed client data:", supabaseClientData);
      throw new Error(`Client creation failed: ${error.message}`);
    }

    console.log("�� Client created successfully:", data);
    await this.logActivity("created", "client", data.id, {
      name: data.full_name,
    });

    // Convert back to frontend format
    return {
      ...data,
      firstName: data.first_name,
      lastName: data.last_name,
      fullName: data.full_name,
      dateOfBirth: data.date_of_birth,
      clientType: data.client_type,
      assignedAttorney: data.assigned_attorney,
      totalCases: data.total_cases,
      totalBilled: data.total_billed,
      outstandingBalance: data.outstanding_balance,
      lastContact: data.last_contact,
      createdDate: data.created_date,
      updatedAt: data.updated_at,
      updatedBy: data.updated_by,
    };
  }

  async updateClient(
    id: string,
    updates: any, // Accept camelCase from frontend
  ): Promise<Client | null> {
    // Convert camelCase to snake_case for Supabase
    const supabaseUpdates = this.convertClientToSupabaseFormat(updates);

    // Handle full_name update if first_name or last_name changed
    if (supabaseUpdates.first_name || supabaseUpdates.last_name) {
      const client = await this.getClient(id);
      if (client) {
        supabaseUpdates.full_name = `${supabaseUpdates.first_name || client.first_name} ${supabaseUpdates.last_name || client.last_name}`;
      }
    }

    const { data, error } = await supabase
      .from("clients")
      .update({
        ...supabaseUpdates,
        updated_at: new Date().toISOString(),
        updated_by: this.currentUser,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating client:", {
        message: error?.message || "N/A",
        details: error?.details || "N/A",
        code: error?.code || "N/A",
        type: error?.constructor?.name || "Unknown",
      });
      console.error("Failed updates object:", supabaseUpdates);
      return null;
    }

    await this.logActivity("updated", "client", id, updates);

    // Convert back to frontend format
    return {
      ...data,
      firstName: data.first_name,
      lastName: data.last_name,
      fullName: data.full_name,
      dateOfBirth: data.date_of_birth,
      clientType: data.client_type,
      assignedAttorney: data.assigned_attorney,
      totalCases: data.total_cases,
      totalBilled: data.total_billed,
      outstandingBalance: data.outstanding_balance,
      lastContact: data.last_contact,
      createdDate: data.created_date,
      updatedAt: data.updated_at,
      updatedBy: data.updated_by,
    };
  }

  // Tasks
  async getTasks(): Promise<Task[]> {
    try {
      console.log("🔍 Attempting to fetch tasks from database...");
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .order("created_date", { ascending: false });

      if (error) {
        const errorMsg =
          typeof error === "object"
            ? error.message || JSON.stringify(error)
            : String(error);
        console.error("❌ Supabase error fetching tasks:", errorMsg);
        console.error("���� Full error object:", {
          message: error?.message || "N/A",
          details: error?.details || "N/A",
          hint: error?.hint || "N/A",
          code: error?.code || "N/A",
          type: error?.constructor?.name || "Unknown",
        });
        return [];
      }

      console.log("����� Successfully fetched tasks:", data?.length || 0);

      // Convert all tasks to frontend format - match actual schema
      return (data || []).map((task) => ({
        ...task,
        assignedTo: task.assigned_to,
        createdBy: task.created_by,
        caseId: task.case_id,
        clientId: task.client_id,
        dueDate: task.due_date,
        estimatedHours: task.estimated_hours,
        actualHours: task.actual_hours,
        createdDate: task.created_date,
        // Note: removed fields that don't exist in actual schema
      }));
    } catch (networkError) {
      console.error("❌ Network error fetching tasks:", {
        message:
          networkError instanceof Error
            ? networkError.message
            : String(networkError),
        type: networkError.constructor.name,
        stack: networkError.stack,
      });

      if (
        networkError instanceof TypeError &&
        networkError.message.includes("Failed to fetch")
      ) {
        console.error("❌ This appears to be a Supabase connectivity issue");
        console.error(
          "���� Returning empty array to allow app to continue functioning",
        );
      } else {
        console.error(
          "❌ This might indicate a connection issue or missing table",
        );
      }
      return [];
    }

    // This line should not be reached due to return statements above
    console.error("⚠️ getTasks reached end without returning - this is a bug");
    return [];
  }

  async getTasksForCase(caseId: string): Promise<Task[]> {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("case_id", caseId)
      .order("created_date", { ascending: false });

    if (error) {
      console.error("Error fetching tasks for case:", error);
      return [];
    }
    return data || [];
  }

  async getTask(id: string): Promise<Task | null> {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching task:", error);
      return null;
    }
    return data;
  }

  async addTask(
    taskData: any, // Accept camelCase from frontend
  ): Promise<Task | null> {
    try {
      console.log("🔍 AddTask called with data:", taskData);

      // Match actual database schema - only include fields that exist
      const insertData = {
        title: taskData.title || "Untitled Task",
        description: taskData.description,
        status: taskData.status || "pending",
        priority: taskData.priority || "medium",
        assigned_to: taskData.assignedTo || this.currentUser,
        created_by: taskData.createdBy || this.currentUser,
        case_id: taskData.caseId, // Critical: ensure caseId is properly mapped
        client_id: taskData.clientId,
        due_date: taskData.dueDate,
        estimated_hours: taskData.estimatedHours,
        actual_hours: taskData.actualHours,
        billable: taskData.billable || false,
        // Note: created_date has DEFAULT so we don't need to set it
      };

      console.log("🔍 Task insert data (matching schema):", insertData);

      // Validate critical fields
      if (!insertData.case_id) {
        console.warn(
          "⚠️ WARNING: case_id is missing! Task will not be linked to case.",
        );
        console.log("Original taskData:", taskData);
      }

      const { data, error } = await supabase
        .from("tasks")
        .insert(insertData)
        .select()
        .single();

      if (error) {
        console.error("❌ Error adding task:", error);
        console.error("❌ Failed task data:", insertData);
        console.error("❌ Original input:", taskData);
        throw new Error(`Task creation failed: ${error.message}`);
      }

      console.log("✅ Task created successfully:", data);
      await this.logActivity("created", "task", data.id, { title: data.title });

      // Convert back to frontend format - match actual schema
      return {
        ...data,
        assignedTo: data.assigned_to,
        createdBy: data.created_by,
        caseId: data.case_id,
        clientId: data.client_id,
        dueDate: data.due_date,
        estimatedHours: data.estimated_hours,
        actualHours: data.actual_hours,
        createdDate: data.created_date,
        // Note: removed fields that don't exist in actual schema
      };
    } catch (error) {
      console.error("❌ AddTask failed:", error);
      throw error;
    }
  }

  // Direct task save test function for debugging
  async testTaskSave(caseId: string): Promise<any> {
    try {
      console.log("🧪 TESTING DIRECT TASK SAVE for case:", caseId);

      const testTask = {
        title: `Test Task ${Date.now()}`,
        description: "Test task to verify saving works",
        status: "pending",
        priority: "medium",
        assigned_to: this.currentUser,
        created_by: this.currentUser,
        case_id: caseId,
        billable: false,
      };

      console.log("🧪 Test task data:", testTask);

      const { data, error } = await supabase
        .from("tasks")
        .insert(testTask)
        .select()
        .single();

      if (error) {
        console.error("🧪 ❌ Test task save failed:", error);
        return { success: false, error: error.message };
      }

      console.log("🧪 ✅ Test task saved successfully:", data);

      // Immediately try to retrieve it
      const { data: retrieveData, error: retrieveError } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", data.id)
        .single();

      if (retrieveError) {
        console.error("🧪 ❌ Test task retrieval failed:", retrieveError);
        return {
          success: false,
          error: `Save succeeded but retrieval failed: ${retrieveError.message}`,
        };
      }

      console.log("�� ✅ Test task retrieved successfully:", retrieveData);
      return {
        success: true,
        data: retrieveData,
        message: "Task save/retrieve test passed!",
      };
    } catch (error) {
      console.error("🧪 ❌ Test task save exception:", error);
      return { success: false, error: error.message };
    }
  }

  async updateTask(
    id: string,
    updates: any, // Accept camelCase from frontend
  ): Promise<Task | null> {
    // Build update data matching actual database schema
    const updateData = {};

    console.log("🔍 UpdateTask called with:", { id, updates });

    // Map camelCase to snake_case for fields that exist in actual schema
    if (updates.title !== undefined) updateData.title = updates.title;
    if (updates.description !== undefined)
      updateData.description = updates.description;
    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.priority !== undefined) updateData.priority = updates.priority;
    if (updates.assignedTo !== undefined)
      updateData.assigned_to = updates.assignedTo;
    if (updates.dueDate !== undefined) updateData.due_date = updates.dueDate;
    if (updates.estimatedHours !== undefined)
      updateData.estimated_hours = updates.estimatedHours;
    if (updates.actualHours !== undefined)
      updateData.actual_hours = updates.actualHours;
    if (updates.billable !== undefined) updateData.billable = updates.billable;

    console.log("🔍 Task update data (matching schema):", updateData);

    const { data, error } = await supabase
      .from("tasks")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("�� Error updating task:", {
        message: error?.message || "N/A",
        details: error?.details || "N/A",
        code: error?.code || "N/A",
        type: error?.constructor?.name || "Unknown",
      });
      console.error("❌ Original updates object:", updates);
      console.error("❌ Update data sent:", updateData);
      throw new Error(`Task update failed: ${error.message}`);
    }

    console.log("✅ Task updated successfully:", data);

    await this.logActivity("updated", "task", id, updates);

    // Convert back to frontend format - match actual schema
    return {
      ...data,
      assignedTo: data.assigned_to,
      createdBy: data.created_by,
      caseId: data.case_id,
      clientId: data.client_id,
      dueDate: data.due_date,
      estimatedHours: data.estimated_hours,
      actualHours: data.actual_hours,
      createdDate: data.created_date,
      // Note: removed fields that don't exist in actual schema
    };
  }

  async deleteTask(id: string): Promise<boolean> {
    try {
      return await connectivityHandler.withRetry(async () => {
        console.log("🗑️ Deleting task:", id);

        const { error } = await supabase.from("tasks").delete().eq("id", id);

        if (error) {
          console.error("❌ Error deleting task:", error);
          throw new Error(`Task deletion failed: ${error.message}`);
        }

        console.log("✅ Task deleted successfully");
        await this.logActivity("deleted", "task", id);
        return true;
      }, "deleteTask");
    } catch (error) {
      console.error("❌ DeleteTask failed:", error);
      throw error;
    }
  }

  // Calendar Events
  async getEvents(): Promise<CalendarEvent[]> {
    try {
      console.log("🔍 Attempting to fetch events from database...");
      const { data, error } = await supabase
        .from("calendar_events")
        .select("*")
        .order("start_date", { ascending: true });

      if (error) {
        const errorMsg =
          typeof error === "object"
            ? error.message || JSON.stringify(error)
            : String(error);
        console.error("❌ Supabase error fetching events:", errorMsg);
        console.error("❌ Full error object:", {
          message: error?.message || "N/A",
          details: error?.details || "N/A",
          hint: error?.hint || "N/A",
          code: error?.code || "N/A",
          type: error?.constructor?.name || "Unknown",
        });
        return [];
      }

      console.log("✅ Successfully fetched events:", data?.length || 0);

      // Convert all events to frontend format
      return (data || []).map((event) => ({
        ...event,
        startDate: event.start_date,
        endDate: event.end_date,
        isAllDay: event.is_all_day,
        caseId: event.case_id,
        clientId: event.client_id,
        assignedTo: event.assigned_to,
        createdBy: event.created_by,
        updatedBy: event.updated_by,
        createdDate: event.created_date,
        updatedAt: event.updated_at,
      }));
    } catch (networkError) {
      console.error("❌ Network error fetching events:", {
        message:
          networkError instanceof Error
            ? networkError.message
            : String(networkError),
        type: networkError.constructor.name,
        stack: networkError.stack,
      });

      if (
        networkError instanceof TypeError &&
        networkError.message.includes("Failed to fetch")
      ) {
        console.error("❌ This appears to be a Supabase connectivity issue");
        console.error(
          "�� Returning empty array to allow app to continue functioning",
        );
      } else {
        console.error(
          "❌ This might indicate a connection issue or missing table",
        );
      }
      return [];
    }
  }

  async getEventsForDate(date: string): Promise<CalendarEvent[]> {
    const { data, error } = await supabase
      .from("calendar_events")
      .select("*")
      .gte("start_date", `${date}T00:00:00`)
      .lt("start_date", `${date}T23:59:59`)
      .order("start_date", { ascending: true });

    if (error) {
      console.error("Error fetching events for date:", error);
      return [];
    }
    return data || [];
  }

  async getEvent(id: string): Promise<CalendarEvent | null> {
    const { data, error } = await supabase
      .from("calendar_events")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching event:", error);
      return null;
    }
    return data;
  }

  async addEvent(
    eventData: any, // Accept camelCase from frontend
  ): Promise<CalendarEvent | null> {
    try {
      return await connectivityHandler.withRetry(async () => {
        console.log(
          "📅 Adding calendar event:",
          eventData.title || "Untitled Event",
        );

        // Convert camelCase to snake_case for Supabase
        const supabaseEventData = this.convertEventToSupabaseFormat(eventData);

        // Generate ID manually to avoid null constraint violation
        const eventId = `EVENT-${Date.now().toString().padStart(15, "0")}`;
        supabaseEventData.id = eventId;
        console.log(
          "���� Converted event data for Supabase:",
          supabaseEventData,
        );

        const { data, error } = await supabase
          .from("calendar_events")
          .insert({
            ...supabaseEventData,
            created_date: new Date().toISOString().split("T")[0],
            updated_by: this.currentUser,
          })
          .select()
          .single();

        if (error) {
          console.error("❌ Error adding event:", error);
          console.error("❌ Failed event data:", supabaseEventData);
          throw new Error(`Event creation failed: ${error.message}`);
        }

        console.log("✅ Event created successfully:", data);
        await this.logActivity("created", "event", data.id, {
          title: data.title,
        });

        // Convert back to frontend format
        return {
          ...data,
          startDate: data.start_date,
          endDate: data.end_date,
          isAllDay: data.is_all_day,
          caseId: data.case_id,
          clientId: data.client_id,
          createdBy: data.created_by,
          createdDate: data.created_date,
          updatedAt: data.updated_at,
          updatedBy: data.updated_by,
        };
      }, "addEvent");
    } catch (error) {
      console.error("❌ AddEvent failed:", error);
      throw error;
    }
  }

  async deleteEvent(id: string): Promise<boolean> {
    try {
      return await connectivityHandler.withRetry(async () => {
        console.log("🗑️ Deleting calendar event:", id);

        const { error } = await supabase
          .from("calendar_events")
          .delete()
          .eq("id", id);

        if (error) {
          console.error("❌ Error deleting event:", error);
          throw new Error(`Event deletion failed: ${error.message}`);
        }

        console.log("✅ Calendar event deleted successfully");
        await this.logActivity("deleted", "event", id);
        return true;
      }, "deleteEvent");
    } catch (error) {
      console.error("❌ DeleteEvent failed:", error);
      throw error;
    }
  }

  // Documents
  async getDocuments(): Promise<Document[]> {
    return connectivityHandler
      .withRetry(async () => {
        console.log("🔍 Attempting to fetch documents from database...");
        const { data, error } = await supabase
          .from("documents")
          .select("*")
          .order("uploaded_date", { ascending: false });

        if (error) {
          console.error("❌ Raw Supabase error fetching documents:", error);
          console.error("❌ Error type:", typeof error);
          console.error("❌ Error keys:", Object.keys(error || {}));

          // Try to extract each property individually
          console.error("❌ Error.message:", error.message);
          console.error("❌ Error.details:", error.details);
          console.error("❌ Error.hint:", error.hint);
          console.error("❌ Error.code:", error.code);
          console.error("❌ Error.name:", error.name);
          console.error("❌ Error.stack:", error.stack);

          // Try JSON.stringify with error handling
          try {
            console.error(
              "❌ JSON.stringify(error):",
              JSON.stringify(error, null, 2),
            );
          } catch (jsonError) {
            console.error("❌ JSON.stringify failed:", jsonError.message);
          }

          const errorMsg = connectivityHandler.getSafeErrorMessage(error);
          console.error("❌ Processed error message:", errorMsg);

          throw new Error(`Failed to fetch documents: ${errorMsg}`);
        }

        console.log("✅ Successfully fetched documents:", data?.length || 0);

        // Convert all documents to frontend format - match actual schema
        return (data || []).map((doc) => ({
          ...doc,
          fileName: doc.file_name,
          fileSize: doc.file_size,
          mimeType: doc.mime_type,
          caseId: doc.case_id,
          uploadedBy: doc.uploaded_by,
          uploadedDate: doc.uploaded_date,
          isConfidential: doc.is_confidential,
          // Note: removed fields that don't exist in actual schema
        }));
      }, "fetch documents")
      .catch((error) => {
        const errorMsg = connectivityHandler.getSafeErrorMessage(error);
        console.error("❌ Failed to fetch documents after retries:", errorMsg);

        // Show user-friendly error in UI
        if (typeof window !== "undefined") {
          console.error(
            "📱 Network connectivity issue - documents unavailable",
          );
        }

        // Return empty array on failure to allow app to continue
        return [];
      });
  }

  async getDocumentsForCase(caseId: string): Promise<Document[]> {
    return connectivityHandler
      .withRetry(async () => {
        console.log("🔍 Attempting to fetch documents for case:", caseId);
        const { data, error } = await supabase
          .from("documents")
          .select("*")
          .eq("case_id", caseId)
          .order("uploaded_date", { ascending: false });

        if (error) {
          const errorMsg = connectivityHandler.getSafeErrorMessage(error);
          console.error("❌ Supabase error fetching case documents:", errorMsg);
          throw new Error(`Failed to fetch case documents: ${errorMsg}`);
        }

        console.log(
          "✅ Successfully fetched case documents:",
          data?.length || 0,
        );
        return data || [];
      }, "fetch case documents")
      .catch((error) => {
        const errorMsg = connectivityHandler.getSafeErrorMessage(error);
        console.error(
          "❌ Failed to fetch case documents after retries:",
          errorMsg,
        );
        return [];
      });
  }

  async getDocument(id: string): Promise<Document | null> {
    return connectivityHandler
      .withRetry(async () => {
        console.log("🔍 Attempting to fetch document:", id);
        const { data, error } = await supabase
          .from("documents")
          .select("*")
          .eq("id", id)
          .single();

        if (error) {
          const errorMsg = connectivityHandler.getSafeErrorMessage(error);
          console.error("❌ Supabase error fetching document:", errorMsg);
          throw new Error(`Failed to fetch document: ${errorMsg}`);
        }

        console.log("✅ Successfully fetched document:", data?.id);
        return data;
      }, "fetch document")
      .catch((error) => {
        const errorMsg = connectivityHandler.getSafeErrorMessage(error);
        console.error("❌ Failed to fetch document after retries:", errorMsg);
        return null;
      });
  }

  async addDocument(
    documentData: any, // Accept camelCase from frontend
  ): Promise<Document | null> {
    try {
      console.log("🔍 AddDocument called with data:", documentData);

      // Generate a simple timestamp-based ID that works regardless of database setup
      const generateSimpleId = () => {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `doc-${timestamp}-${random}`;
      };

      // Match actual database schema - only include fields that exist
      const insertData = {
        id: generateSimpleId(), // Use simple timestamp-based ID
        title: documentData.title,
        description: documentData.description,
        type: documentData.type,
        file_name: documentData.fileName,
        file_size: documentData.fileSize,
        mime_type: documentData.mimeType,
        case_id: documentData.caseId, // Critical: ensure caseId is properly mapped
        uploaded_by: documentData.uploadedBy,
        is_confidential: documentData.isConfidential || false,
        file_url: documentData.fileContent
          ? `data:${documentData.mimeType};base64,${documentData.fileContent}`
          : null,
        // Note: uploaded_date has DEFAULT so we don't need to set it
      };

      console.log("🔍 Document insert data (matching schema):", insertData);

      // Validate critical fields
      if (!insertData.case_id) {
        console.warn(
          "⚠️ WARNING: case_id is missing! Document will not be linked to case.",
        );
        console.log("Original documentData:", documentData);
      }

      const { data, error } = await connectivityHandler.withRetry(async () => {
        const result = await supabase
          .from("documents")
          .insert(insertData)
          .select()
          .single();

        if (result.error) {
          console.error("❌ Error adding document:", result.error);
          console.error("❌ Failed document data:", insertData);
          throw new Error(`Document creation failed: ${result.error.message}`);
        }

        return result;
      }, "addDocument");

      if (error) {
        throw error;
      }

      console.log("✅ Document created successfully:", data);
      await this.logActivity("created", "document", data.id, {
        title: data.title,
      });

      // Convert back to frontend format - match actual schema
      return {
        ...data,
        fileName: data.file_name,
        fileSize: data.file_size,
        mimeType: data.mime_type,
        caseId: data.case_id,
        uploadedBy: data.uploaded_by,
        uploadedDate: data.uploaded_date,
        isConfidential: data.is_confidential,
        // Note: removed fields that don't exist in actual schema
      };
    } catch (error) {
      console.error("❌ AddDocument failed:", error);
      throw error;
    }
  }

  async updateDocument(
    id: string,
    updates: Database["public"]["Tables"]["documents"]["Update"],
  ): Promise<Document | null> {
    const document = await this.getDocument(id);
    if (!document) return null;

    try {
      const { data, error } = await connectivityHandler.withRetry(async () => {
        const result = await supabase
          .from("documents")
          .update({
            ...updates,
            last_modified: new Date().toISOString().split("T")[0],
            version: document.version + 1,
            updated_by: this.currentUser,
          })
          .eq("id", id)
          .select()
          .single();

        if (result.error) {
          console.error("❌ Error updating document:", result.error);
          throw new Error(`Document update failed: ${result.error.message}`);
        }

        return result;
      }, "updateDocument");

      await this.logActivity("updated", "document", id, updates);
      return data;
    } catch (error) {
      console.error("❌ UpdateDocument failed:", error);
      return null;
    }
  }

  async deleteDocument(id: string): Promise<boolean> {
    try {
      return await connectivityHandler.withRetry(async () => {
        console.log("🗑️ Deleting document:", id);

        const { error } = await supabase
          .from("documents")
          .delete()
          .eq("id", id);

        if (error) {
          console.error("❌ Error deleting document:", error);
          throw new Error(`Document deletion failed: ${error.message}`);
        }

        console.log("✅ Document deleted successfully");
        await this.logActivity("deleted", "document", id);
        return true;
      }, "deleteDocument");
    } catch (error) {
      console.error("❌ DeleteDocument failed:", error);
      throw error;
    }
  }

  // User Activity
  async getUserActivity(limit: number = 50): Promise<UserActivity[]> {
    const { data, error } = await supabase
      .from("user_activity")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching user activity:", error);
      return [];
    }
    return data || [];
  }

  // Subscription methods for real-time updates
  subscribeToCases(listener: (cases: Case[]) => void): () => void {
    this.caseListeners.push(listener);
    // Immediately fetch and send current data
    this.getCases().then(listener);

    return () => {
      const index = this.caseListeners.indexOf(listener);
      if (index > -1) this.caseListeners.splice(index, 1);
    };
  }

  subscribeToClients(listener: (clients: Client[]) => void): () => void {
    this.clientListeners.push(listener);
    this.getClients().then(listener);

    return () => {
      const index = this.clientListeners.indexOf(listener);
      if (index > -1) this.clientListeners.splice(index, 1);
    };
  }

  subscribeToTasks(listener: (tasks: Task[]) => void): () => void {
    this.taskListeners.push(listener);
    this.getTasks().then(listener);

    return () => {
      const index = this.taskListeners.indexOf(listener);
      if (index > -1) this.taskListeners.splice(index, 1);
    };
  }

  subscribeToEvents(listener: (events: CalendarEvent[]) => void): () => void {
    this.eventListeners.push(listener);
    this.getEvents().then(listener);

    return () => {
      const index = this.eventListeners.indexOf(listener);
      if (index > -1) this.eventListeners.splice(index, 1);
    };
  }

  subscribeToDocuments(listener: (documents: Document[]) => void): () => void {
    this.documentListeners.push(listener);
    this.getDocuments().then(listener);

    return () => {
      const index = this.documentListeners.indexOf(listener);
      if (index > -1) this.documentListeners.splice(index, 1);
    };
  }

  subscribeToActivity(
    listener: (activities: UserActivity[]) => void,
  ): () => void {
    this.activityListeners.push(listener);
    this.getUserActivity().then(listener);

    return () => {
      const index = this.activityListeners.indexOf(listener);
      if (index > -1) this.activityListeners.splice(index, 1);
    };
  }

  // Document download functionality
  async downloadDocument(documentId: string): Promise<void> {
    try {
      console.log("🔍 Downloading document:", documentId);

      // Get the document from database
      const document = await this.getDocument(documentId);
      if (!document) {
        throw new Error("Document not found");
      }

      // Check if document has file content
      if (!document.file_url || !document.file_url.startsWith("data:")) {
        throw new Error("Document content not available for download");
      }

      // Parse the data URL to extract the base64 content
      const [header, base64Content] = document.file_url.split(",");
      if (!base64Content) {
        throw new Error("Invalid document format");
      }

      // Convert base64 to blob
      const binaryString = atob(base64Content);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const blob = new Blob([bytes], {
        type: document.mime_type || "application/octet-stream",
      });

      // Create download link
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = document.file_name || "document";

      // Trigger download
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);

      // Clean up
      URL.revokeObjectURL(url);

      console.log("✅ Document downloaded successfully:", document.file_name);

      // Log the download activity
      await this.logActivity("downloaded", "document", documentId, {
        fileName: document.file_name,
      });
    } catch (error) {
      console.error("❌ Document download failed:", error);
      throw error;
    }
  }

  // Set current user (for authentication integration)
  setCurrentUser(userName: string) {
    this.currentUser = userName;
  }

  getCurrentUser(): string {
    return this.currentUser;
  }

  // Cleanup method
  cleanup() {
    this.channels.forEach((channel) => {
      supabase.removeChannel(channel);
    });
    this.channels = [];
  }
}

export const supabaseStore = new SupabaseStore();
