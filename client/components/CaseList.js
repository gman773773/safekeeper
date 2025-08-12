import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function CaseList() {
  const [cases, setCases] = useState([]);

  useEffect(() => {
    const fetchCases = async () => {
      const { data, error } = await supabase
        .from('cases')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) console.error(error);
      else setCases(data);
    };

    fetchCases();

    const channel = supabase
      .channel('cases-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cases' }, (payload) => {
        console.log('Change received:', payload);
        fetchCases();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div>
      <h2>Case List</h2>
      <table className="table-auto w-full">
        <thead>
          <tr>
            <th>Case Number</th>
            <th>Client Name</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Assigned To</th>
          </tr>
        </thead>
        <tbody>
          {cases.map((caseItem) => (
            <tr key={caseItem.id}>
              <td>{caseItem.case_number}</td>
              <td>{caseItem.client_name}</td>
              <td>{caseItem.status}</td>
              <td>{caseItem.priority}</td>
              <td>{caseItem.assigned_staff}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
