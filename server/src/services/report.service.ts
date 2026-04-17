import { supabaseAdmin } from '../config/supabase';
import { AdministrationReport } from '../types';

export class ReportService {
  static async createReport(report: AdministrationReport) {
    const { data, error } = await supabaseAdmin
      .from('administration_reports')
      .insert([report])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  static async getAllReports() {
    const { data, error } = await supabaseAdmin
      .from('administration_reports')
      .select(`
        *,
        departments ( name )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }
}