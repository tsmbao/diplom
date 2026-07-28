import React, { useState } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

export default function ReportScreen({ role, data }) {
  // Жишээ өгөгдөл (Backend-ээс орж ирнэ гэж үзвэл)
  const reportData = data || [
    { id: 1, title: 'Замын нүх', category: 'Дэд бүтэц', status: 'Шийдвэрлэсэн', date: '2026-05-20' },
    { id: 2, title: 'Гэрэлтүүлэггүй', category: 'Тохижилт', status: 'Хүлээгдэж буй', date: '2026-05-22' },
  ];

  // 1. Excel файлаар татах функц (Устгаж болохгүй хуучин логик)
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Тайлан");
    XLSX.writeFile(workbook, "Darhan247_Tailan.xlsx");
  };

  // 2. PDF файлаар татах функц (Шинээр нэмэгдсэн)
  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // PDF-ийн толгой хэсэг
    doc.text("Дархан 24/7 - Нэгдсэн тайлан", 14, 15);
    
    // Хүснэгтийн багана болон мөрүүдийг тодорхойлох
    const tableColumn = ["ID", "Гарчиг", "Ангилал", "Төлөв", "Огноо"];
    const tableRows = [];

    reportData.forEach(item => {
      const rowData = [item.id, item.title, item.category, item.status, item.date];
      tableRows.push(rowData);
    });

    // Хүснэгтийг PDF рүү зурах
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 20,
    });

    doc.save("Darhan247_Tailan.pdf");
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">Системийн тайлан</h2>
        
        {/* Файл татах товчнууд */}
        <div className="flex gap-3">
          <button 
            onClick={exportToExcel}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            📊 Excel татах
          </button>
          
          <button 
            onClick={exportToPDF}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
          >
            📄 PDF татах
          </button>
        </div>
      </div>

      {/* Тайлангийн хүснэгт харуулах хэсэг (UI) */}
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 text-slate-600 text-sm">
            <th className="p-3 border-b border-slate-200">ID</th>
            <th className="p-3 border-b border-slate-200">Гарчиг</th>
            <th className="p-3 border-b border-slate-200">Ангилал</th>
            <th className="p-3 border-b border-slate-200">Төлөв</th>
            <th className="p-3 border-b border-slate-200">Огноо</th>
          </tr>
        </thead>
        <tbody>
          {reportData.map((row) => (
            <tr key={row.id} className="text-sm text-slate-700 hover:bg-slate-50">
              <td className="p-3 border-b border-slate-100">{row.id}</td>
              <td className="p-3 border-b border-slate-100">{row.title}</td>
              <td className="p-3 border-b border-slate-100">{row.category}</td>
              <td className="p-3 border-b border-slate-100">
                <span className={`px-2 py-1 rounded-full text-xs ${row.status === 'Шийдвэрлэсэн' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                  {row.status}
                </span>
              </td>
              <td className="p-3 border-b border-slate-100">{row.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}