import { Request, Response } from 'express';
import { ReportService } from '../services/report.service';

export const getReports = async (req: Request, res: Response) => {
  try {
    const reports = await ReportService.getAllReports();
    res.status(200).json({ status: 'success', data: reports });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

export const submitReport = async (req: Request, res: Response) => {
  try {
    const { department_id, title, content, performance_score } = req.body;
    
    if (!department_id || !title || !content) {
      return res.status(400).json({ status: 'error', message: 'Données incomplètes (department_id, title, content requis).' });
    }

    const newReport = await ReportService.createReport({
      department_id,
      title,
      content,
      performance_score,
      status: 'pending'
    });
    
    res.status(201).json({ status: 'success', message: 'Rapport soumis avec succès', data: newReport });
  } catch (error: any) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};