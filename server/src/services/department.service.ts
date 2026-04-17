import { supabaseAdmin } from '../config/supabase';
import { Department } from '../types';

export class DepartmentService {
  static async getAllDepartments() {
    const { data, error } = await supabaseAdmin
      .from('departments')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;
    return data;
  }

  static async createDepartment(department: Department) {
    const { data, error } = await supabaseAdmin
      .from('departments')
      .insert([department])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}