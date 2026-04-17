import { Request, Response } from 'express';
import { DepartmentService } from '../services/department.service';
import { ApiResponse, Department } from '../types';

export const getDepartments = async (req: Request, res: Response) => {
  try {
    const departments = await DepartmentService.getAllDepartments();
    const response: ApiResponse<Department[]> = { status: 'success', data: departments };
    res.status(200).json(response);
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const addDepartment = async (req: Request, res: Response) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ status: 'error', message: 'Le nom du département est requis' });
    }
    const newDepartment = await DepartmentService.createDepartment({ name, description });
    res.status(201).json({ status: 'success', message: 'Département créé', data: newDepartment });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};