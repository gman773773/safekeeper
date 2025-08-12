import { dataStore } from "./dataStore";
import { supabaseStore } from "./supabaseStore";

/**
 * Migration utility to move from local dataStore to Supabase
 * This helps preserve existing data when switching to real-time collaboration
 */
export class MigrationUtility {
  /**
   * Migrate all data from local dataStore to Supabase
   */
  static async migrateToSupabase(): Promise<void> {
    console.log("Starting migration from local dataStore to Supabase...");

    try {
      // Migrate clients first (since cases reference them)
      const clients = dataStore.getClients();
      console.log(`Migrating ${clients.length} clients...`);

      for (const client of clients) {
        await supabaseStore.addClient({
          id: client.id,
          first_name: client.firstName,
          last_name: client.lastName,
          email: client.email,
          phone: client.phone,
          address_street: client.address?.street,
          address_city: client.address?.city,
          address_state: client.address?.state,
          address_zip: client.address?.zipCode,
          date_of_birth: client.dateOfBirth,
          emergency_contact_name: client.emergencyContact?.name,
          emergency_contact_phone: client.emergencyContact?.phone,
          emergency_contact_relationship: client.emergencyContact?.relationship,
          status: client.status,
          client_type: client.clientType,
          source: client.source,
          assigned_attorney: client.assignedAttorney,
          total_cases: client.totalCases,
          total_billed: client.totalBilled,
          outstanding_balance: client.outstandingBalance,
          last_contact: client.lastContact,
          notes: client.notes,
        });
      }

      // Migrate cases
      const cases = dataStore.getCases();
      console.log(`Migrating ${cases.length} cases...`);

      for (const case_ of cases) {
        await supabaseStore.addCase({
          id: case_.id,
          client_id: case_.clientId,
          client_name: case_.clientName,
          case_title: case_.caseTitle,
          type: case_.type,
          status: case_.status,
          priority: case_.priority,
          assigned_attorney: case_.assignedAttorney,
          description: case_.description,
          charges: case_.charges,
          conviction_date: case_.convictionDate,
          sentence: case_.sentence,
          jurisdiction: case_.jurisdiction,
          court_name: case_.courtName,
          idoc_number: case_.idocNumber,
          facility: case_.facility,
          expected_release: case_.expectedRelease,
          eligibility_status: case_.eligibilityStatus,
          retainer_amount: case_.retainerAmount,
          hourly_rate: case_.hourlyRate,
          time_logged: case_.timeLogged,
          total_billed: case_.totalBilled,
          outstanding_balance: case_.outstandingBalance,
          client_tier: case_.clientTier,
          satisfaction_score: case_.satisfactionScore,
          referral_source: case_.referralSource,
          documents: case_.documents,
          communications: case_.communications,
          next_hearing: case_.nextHearing,
          deadline: case_.deadline,
          tags: case_.tags,
        });
      }

      // Migrate tasks
      const tasks = dataStore.getTasks();
      console.log(`Migrating ${tasks.length} tasks...`);

      for (const task of tasks) {
        await supabaseStore.addTask({
          id: task.id,
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          assigned_to: task.assignedTo,
          created_by: task.createdBy,
          case_id: task.caseId,
          client_id: task.clientId,
          due_date: task.dueDate,
          completed_date: task.completedDate,
          estimated_hours: task.estimatedHours,
          actual_hours: task.actualHours,
          billable: task.billable,
          tags: task.tags,
        });
      }

      // Migrate calendar events
      const events = dataStore.getEvents();
      console.log(`Migrating ${events.length} calendar events...`);

      for (const event of events) {
        await supabaseStore.addEvent({
          id: event.id,
          title: event.title,
          description: event.description,
          type: event.type,
          start_date: event.startDate,
          end_date: event.endDate,
          is_all_day: event.isAllDay,
          location: event.location,
          attendees: event.attendees,
          case_id: event.caseId,
          client_id: event.clientId,
          reminders: event.reminders,
          created_by: event.createdBy,
        });
      }

      // Migrate documents (if any exist in local store)
      const documents = dataStore.getDocuments();
      console.log(`Migrating ${documents.length} documents...`);

      for (const document of documents) {
        await supabaseStore.addDocument({
          id: document.id,
          title: document.title,
          description: document.description,
          type: document.type,
          file_name: document.fileName,
          file_size: document.fileSize,
          mime_type: document.mimeType,
          case_id: document.caseId,
          client_id: document.clientId,
          uploaded_by: document.uploadedBy,
          tags: document.tags,
          is_confidential: document.isConfidential,
          file_url: document.fileUrl,
        });
      }

      console.log("Migration completed successfully!");
    } catch (error) {
      console.error("Migration failed:", error);
      throw error;
    }
  }

  /**
   * Test Supabase connection
   */
  static async testSupabaseConnection(): Promise<boolean> {
    try {
      const cases = await supabaseStore.getCases();
      console.log("Supabase connection successful!");
      return true;
    } catch (error) {
      console.error("Supabase connection failed:", error);
      return false;
    }
  }

  /**
   * Compare data between local and Supabase stores
   */
  static async compareStores(): Promise<void> {
    console.log("Comparing local dataStore with Supabase...");

    const localCases = dataStore.getCases();
    const supabaseCases = await supabaseStore.getCases();

    const localTasks = dataStore.getTasks();
    const supabaseTasks = await supabaseStore.getTasks();

    const localClients = dataStore.getClients();
    const supabaseClients = await supabaseStore.getClients();

    const localEvents = dataStore.getEvents();
    const supabaseEvents = await supabaseStore.getEvents();

    console.log("Data comparison:");
    console.log(
      `Cases - Local: ${localCases.length}, Supabase: ${supabaseCases.length}`,
    );
    console.log(
      `Tasks - Local: ${localTasks.length}, Supabase: ${supabaseTasks.length}`,
    );
    console.log(
      `Clients - Local: ${localClients.length}, Supabase: ${supabaseClients.length}`,
    );
    console.log(
      `Events - Local: ${localEvents.length}, Supabase: ${supabaseEvents.length}`,
    );
  }
}
