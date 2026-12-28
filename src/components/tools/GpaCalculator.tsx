import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { recordRecentTool } from '../../lib/storage';

const GRADE_POINTS: Record<string, number> = {
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  D: 1.0,
  F: 0.0,
};

export default function GpaCalculator() {
  const [courses, setCourses] = useState([
    { id: 1, name: 'Course 1', credits: 3, grade: 'A' },
    { id: 2, name: 'Course 2', credits: 3, grade: 'B+' },
  ]);

  useEffect(() => {
    recordRecentTool('gpa-calculator');
  }, []);

  const gpa = useMemo(() => {
    let totalCredits = 0;
    let totalPoints = 0;
    for (const c of courses) {
      const cr = Number(c.credits) || 0;
      totalCredits += cr;
      totalPoints += cr * (GRADE_POINTS[c.grade] ?? 0);
    }
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
  }, [courses]);

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        {courses.map((c, idx) => (
          <div key={c.id} className="grid grid-cols-12 gap-2 items-center">
            <input
              type="text"
              value={c.name}
              onChange={(e) => setCourses(courses.map((item) => (item.id === c.id ? { ...item, name: e.target.value } : item)))}
              aria-label={`Course ${idx + 1} name`}
              className="col-span-5 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
            <input
              type="number"
              min={0.5}
              max={10}
              step={0.5}
              value={c.credits}
              onChange={(e) => setCourses(courses.map((item) => (item.id === c.id ? { ...item, credits: Number(e.target.value) } : item)))}
              aria-label={`Course ${idx + 1} credits`}
              className="col-span-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 text-sm"
            />
            <select
              value={c.grade}
              onChange={(e) => setCourses(courses.map((item) => (item.id === c.id ? { ...item, grade: e.target.value } : item)))}
              aria-label={`Course ${idx + 1} grade`}
              className="col-span-3 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 text-sm"
            >
              {Object.keys(GRADE_POINTS).map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setCourses(courses.filter((item) => item.id !== c.id))}
              aria-label="Remove course"
              className="col-span-1 min-h-[44px] inline-flex items-center justify-center text-slate-500 hover:text-red-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setCourses([...courses, { id: Date.now(), name: `Course ${courses.length + 1}`, credits: 3, grade: 'B' }])}
        className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border-2 border-slate-200 dark:border-slate-700 font-semibold text-sm"
      >
        <Plus className="w-4 h-4" /> Add course
      </button>

      <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-5 text-center">
        <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Estimated GPA (4.0 scale)</div>
        <div className="text-4xl font-extrabold text-slate-900 dark:text-white mt-1">{gpa}</div>
      </div>
    </div>
  );
}
