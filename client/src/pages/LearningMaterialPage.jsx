import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Search,
  ExternalLink,
  Download,
  Eye,
  X,
  FileText,
  FolderOpen,
  FolderArchive,
  Layers,
  Sparkles,
  Maximize2,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { EmptyState } from '../components/EmptyState';
import { tracker } from '../services/tracker';

const DRIVE_FOLDER_ID = '1iMmrTNARZh03kdYssmwjFAvee3FIJxNE';
const DRIVE_FOLDER_URL = `https://drive.google.com/drive/folders/${DRIVE_FOLDER_ID}?usp=sharing`;

// The 22 verified individual notes from Yash Lakhani's Google Drive folder
export const VERIFIED_DRIVE_NOTES = [
  {
    id: 'note-1',
    driveId: '1Eh3mPC7gwj5XrnAbZJuj-RX1bKAo00q2',
    title: 'Handwritten Java Notes (IMP Only)',
    fileName: 'Handwritten Java notes (IMP only)',
    category: 'Programming & OOPs',
    description: 'High-yield Java interview notes focusing exclusively on frequently tested questions and concepts.',
    tags: ['Java', 'IMP Topics', 'Interview'],
  },
  {
    id: 'note-2',
    driveId: '15Y-0pF3zon0HTuTpk9UBRYGs6I31vsx-',
    title: 'Advanced DSA Notes',
    fileName: 'Advanced DSA notes.pdf',
    category: 'DSA & Problem Solving',
    description: 'Advanced Data Structures & Algorithms notes covering trees, graphs, dynamic programming, backtracking, and optimization.',
    tags: ['DSA', 'Trees', 'Graphs', 'DP'],
  },
  {
    id: 'note-3',
    driveId: '1SnkSRUMTnxobQcYGfk064O57M6BCSkLe',
    title: 'DSA Notes 📗',
    fileName: '𝘿𝙎𝘼 𝙉𝙤𝙩𝙚𝙨 📗.pdf',
    category: 'DSA & Problem Solving',
    description: 'Core DSA revision notes with concepts, complexity analysis, and frequently tested placement patterns.',
    tags: ['DSA', 'Algorithms', 'Revision'],
  },
  {
    id: 'note-4',
    driveId: '1mrTVbKgiEaeYgDRVIU9nyTpQ5OT2G8Qt',
    title: 'DSA Cheat Sheet',
    fileName: 'DSA Cheat Sheet (1).pdf',
    category: 'DSA & Problem Solving',
    description: 'Quick reference DSA cheatsheet for last-minute placement interview revisions and key formula reviews.',
    tags: ['DSA', 'Cheatsheet', 'Formulas'],
  },
  {
    id: 'note-5',
    driveId: '1q5bnQBcTCuHL63CklUTRuoKdznvvDHUY',
    title: 'Top 50 DSA Interview Questions',
    fileName: 'Top 50 DSA Interview Questions.pdf',
    category: 'DSA & Problem Solving',
    description: 'Curated list of 50 most frequently asked coding interview questions in campus placement exams.',
    tags: ['DSA', 'Top 50', 'Interview Prep'],
  },
  {
    id: 'note-6',
    driveId: '1E1Y74jr21c5LG03ToYbsXsdRpZJ8p7yj',
    title: 'LeetCode SDE Sheet',
    fileName: 'Leetcode SDE Sheet.pdf',
    category: 'DSA & Problem Solving',
    description: 'Structured SDE preparation sheet mapping top LeetCode problems categorized by topic and difficulty level.',
    tags: ['LeetCode', 'SDE', 'Coding'],
  },
  {
    id: 'note-7',
    driveId: '15b5YbOKITSrTPLB9qrzf-2gByDmK-1xi',
    title: 'OOPs Handwritten Notes',
    fileName: 'OOPs Handwritten Notes.pdf',
    category: 'Programming & OOPs',
    description: 'Object-Oriented Programming concepts: Encapsulation, Abstraction, Inheritance, Polymorphism with code examples.',
    tags: ['OOPs', 'Classes', 'Polymorphism'],
  },
  {
    id: 'note-8',
    driveId: '1cQ2lz6k1FDaJtBC2q5wQxuDC8uTI91--',
    title: 'C Language Handwritten Notes',
    fileName: 'C-Handwritten Notes.pdf',
    category: 'Programming & OOPs',
    description: 'Handwritten C programming notes covering pointers, dynamic memory allocation, structures, and recursion.',
    tags: ['C', 'Pointers', 'Memory'],
  },
  {
    id: 'note-9',
    driveId: '1m8v-iv2yQZ3qzSauvI51dXWAU5ZZ0jdy',
    title: 'C Handwritten Notes (Vol 2)',
    fileName: 'C-Handwritten Notes (1).pdf',
    category: 'Programming & OOPs',
    description: 'Extended C programming revision notes with interview code walkthroughs and debugging tips.',
    tags: ['C Language', 'Practice', 'Notes'],
  },
  {
    id: 'note-10',
    driveId: '1bQzgxZeSy568S-yZutgU0OfM4RyseCFU',
    title: 'Java Complete Notes',
    fileName: 'Java_Complete_Notes.pdf',
    category: 'Programming & OOPs',
    description: 'End-to-end Java guide including Core Java, Collections Framework, Multithreading, Exceptions, and JVM architecture.',
    tags: ['Java', 'Collections', 'Multithreading'],
  },
  {
    id: 'note-11',
    driveId: '1N-HLXcJdZ2UQ83mgyqLRT8LoVdpNi7rK',
    title: 'Java Fundamental Notes',
    fileName: 'Java Fundamental notes (1).pdf',
    category: 'Programming & OOPs',
    description: 'Foundations of Java programming: syntax, classes, access specifiers, inheritance, and core principles.',
    tags: ['Java', 'Core Java', 'Fundamentals'],
  },
  {
    id: 'note-12',
    driveId: '19JTiDM4F4SW3VuRLTguUoLEwdNDPWF7v',
    title: 'HTML Handwritten Notes',
    fileName: 'HTML Handwritten Notes (1).pdf',
    category: 'Web Development',
    description: 'HTML5 handwritten notes with semantic tags, forms, tables, accessibility, and modern web fundamentals.',
    tags: ['HTML5', 'Web Dev', 'Frontend'],
  },
  {
    id: 'note-13',
    driveId: '19qQsTq8HhAhGDLsArp9bSCl2dn9q8HAv',
    title: 'JavaScript Complete Notes',
    fileName: 'JavaScript - Notes.pdf',
    category: 'Web Development',
    description: 'Modern JS: closures, event loop, promises, async/await, prototypes, and ES6+ features in depth.',
    tags: ['JavaScript', 'ES6', 'Async'],
  },
  {
    id: 'note-14',
    driveId: '14TvCKPD127PZuE3jN-3-6bq4IykyQqMu',
    title: 'JavaScript Fundamentals',
    fileName: 'javascript Fundamentle.pdf',
    category: 'Web Development',
    description: 'Core JavaScript fundamentals: variables, scope, functions, arrays, objects, and DOM manipulation.',
    tags: ['JavaScript', 'DOM', 'Basics'],
  },
  {
    id: 'note-15',
    driveId: '1v5vXIouRhz1o3PF6L3Jxy-T6Zn29tUtI',
    title: 'JavaScript Handwritten Notes',
    fileName: 'Javascript Handwritten Notes.pdf',
    category: 'Web Development',
    description: 'Clean handwritten notes on JavaScript interview questions, tricky outputs, and scoping quirks.',
    tags: ['JavaScript', 'Handwritten', 'Interview'],
  },
  {
    id: 'note-16',
    driveId: '1pGV6L3KwZWB8TUJNaQ6RMOmkiokYrtpD',
    title: 'Node.js Handwritten Notes',
    fileName: 'NodeJS-Handwritten-Notes.pdf',
    category: 'Web Development',
    description: 'Node.js backend concepts: Event-driven architecture, Buffer & Streams, fs module, and HTTP server.',
    tags: ['Node.js', 'Backend', 'Runtime'],
  },
  {
    id: 'note-17',
    driveId: '1_0IxhMByuRJelmTF-IZhO3KX6Ar5-nxD',
    title: 'Express.js Handwritten Notes',
    fileName: 'ExpressJS-Handwritten-Notes.pdf',
    category: 'Web Development',
    description: 'Express.js web framework guide: routing, middleware, RESTful API design, and error handling.',
    tags: ['Express.js', 'APIs', 'Middleware'],
  },
  {
    id: 'note-18',
    driveId: '1TXAVPd0CLxvMSx3DVuzyU-nvYAspdMd-',
    title: 'SQL Complete Notes',
    fileName: 'SQL-Notes.pdf',
    category: 'Databases & SQL',
    description: 'Comprehensive SQL notes: DDL, DML, DCL, indexing, views, stored procedures, and query optimizations.',
    tags: ['SQL', 'RDBMS', 'Queries'],
  },
  {
    id: 'note-19',
    driveId: '1DE99O4VWrQHfhrBzW4N6ICIH56wIV8Ud',
    title: 'SQL Handwritten Notes',
    fileName: 'SQL Handwritten Notes .pdf',
    category: 'Databases & SQL',
    description: 'Handwritten SQL query examples: complex joins, nested subqueries, grouping, and window functions.',
    tags: ['SQL', 'Joins', 'Subqueries'],
  },
  {
    id: 'note-20',
    driveId: '1UuE7Hb8jCUI-oOMqJo8Qk19MWo_x5uIQ',
    title: 'MongoDB Handwritten Notes',
    fileName: 'MongoDB Handwritten Notes (1).pdf',
    category: 'Databases & SQL',
    description: 'NoSQL MongoDB guide: schema design, aggregation pipeline, indexing, and CRUD operations.',
    tags: ['MongoDB', 'NoSQL', 'Database'],
  },
  {
    id: 'note-21',
    driveId: '1T4HL8RWdQxpxmCAWdNuutn3kwBK6ZzpR',
    title: 'Handwritten Aptitude Notes',
    fileName: 'handwritten aptitude.pdf',
    category: 'Aptitude & Reasoning',
    description: 'Quantitative aptitude and logical reasoning formulas, shortcut tricks, and speed calculation techniques.',
    tags: ['Aptitude', 'Reasoning', 'Maths'],
  },
  {
    id: 'note-22',
    driveId: '1TqEjeiPbVGRHGN6-UWO2m89T6HxZWUYH',
    title: 'HR Interview Questions & Answers',
    fileName: 'HR interview Questions .pdf',
    category: 'HR & Interview Prep',
    description: 'Top HR round questions, behavioral questions, STAR method responses, and company placement advice.',
    tags: ['HR Round', 'Behavioral', 'STAR Method'],
  },
];

const CATEGORIES = [
  'All Notes',
  'DSA & Problem Solving',
  'Programming & OOPs',
  'Web Development',
  'Databases & SQL',
  'Aptitude & Reasoning',
  'HR & Interview Prep',
];

const CATEGORY_COLORS = {
  'DSA & Problem Solving': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    accent: 'hover:border-emerald-300',
  },
  'Programming & OOPs': {
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    iconBg: 'bg-blue-50 text-blue-600 border-blue-100',
    accent: 'hover:border-blue-300',
  },
  'Web Development': {
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    accent: 'hover:border-indigo-300',
  },
  'Databases & SQL': {
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
    accent: 'hover:border-amber-300',
  },
  'Aptitude & Reasoning': {
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    iconBg: 'bg-purple-50 text-purple-600 border-purple-100',
    accent: 'hover:border-purple-300',
  },
  'HR & Interview Prep': {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
    accent: 'hover:border-rose-300',
  },
};

export const LearningMaterialPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQueryParam = searchParams.get('search') || '';
  const categoryQueryParam = searchParams.get('category') || '';

  const [searchQuery, setSearchQuery] = useState(searchQueryParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryQueryParam);
  const [previewNote, setPreviewNote] = useState(null);

  // Sync state with URL params
  useEffect(() => {
    setSearchQuery(searchQueryParam);
    setSelectedCategory(categoryQueryParam);
  }, [searchQueryParam, categoryQueryParam]);

  const updateFilters = (newParams) => {
    const params = new URLSearchParams(searchParams);
    Object.keys(newParams).forEach((key) => {
      if (!newParams[key] || newParams[key] === 'All Notes') {
        params.delete(key);
      } else {
        params.set(key, newParams[key]);
      }
    });
    setSearchParams(params);
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setSearchParams({});
  };

  // Filter notes based on search & category
  const filteredNotes = useMemo(() => {
    return VERIFIED_DRIVE_NOTES.filter((note) => {
      const matchesCategory =
        !selectedCategory ||
        selectedCategory === 'All Notes' ||
        note.category.toLowerCase() === selectedCategory.toLowerCase();

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        note.title.toLowerCase().includes(query) ||
        note.fileName.toLowerCase().includes(query) ||
        note.description.toLowerCase().includes(query) ||
        note.category.toLowerCase().includes(query) ||
        note.tags.some((tag) => tag.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  // Counts per category
  const categoryCounts = useMemo(() => {
    const counts = { 'All Notes': VERIFIED_DRIVE_NOTES.length };
    VERIFIED_DRIVE_NOTES.forEach((note) => {
      counts[note.category] = (counts[note.category] || 0) + 1;
    });
    return counts;
  }, []);

  const hasFilters = searchQuery || (selectedCategory && selectedCategory !== 'All Notes');

  return (
    <div style={{ background: 'var(--bg-page)', minHeight: '100vh' }} className="page-fade-in">
      {/* Page Header */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border-light)', padding: '2.25rem 0 1.875rem' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div>
              <div className="section-eyebrow" style={{ marginBottom: '0.75rem' }}>
                <BookOpen style={{ width: 12, height: 12 }} aria-hidden="true" />
                Verified Study Material
              </div>
              <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800, color: 'var(--text-900)', letterSpacing: '-0.025em', marginBottom: '0.5rem' }}>
                Placement Preparation Notes
              </h1>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-500)', maxWidth: 640, lineHeight: 1.65 }}>
                Handwritten notes, problem sheets, and interview guides curated by{' '}
                <strong style={{ color: 'var(--text-700)', fontWeight: 600 }}>Yash Lakhani</strong> for GECR
                students. View each note individually, preview online, or open directly in Google Drive.
              </p>
            </div>

            {/* Quick stats pill */}
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem 1.25rem', background: 'var(--bg-section)' }}>
              <div style={{ width: 42, height: 42, borderRadius: 'var(--r-lg)', background: 'var(--navy)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.125rem' }}>
                22
              </div>
              <div style={{ fontSize: '0.75rem' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-900)' }}>Verified Notes</div>
                <div style={{ color: 'var(--text-500)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <CheckCircle2 style={{ width: 12, height: 12, color: 'var(--green)' }} /> 100% Free for GECR
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.25rem 3.5rem' }}>
        {/* Google Drive Folder Direct Access Banner */}
        <div style={{
          marginBottom: '1.75rem',
          background: 'var(--navy)',
          borderRadius: 'var(--r-xl)',
          padding: '1.375rem 1.75rem',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.25rem',
          flexWrap: 'wrap',
          boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
            <div style={{ width: 42, height: 42, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 'var(--r-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FolderArchive style={{ width: 20, height: 20, color: 'var(--amber-light)' }} aria-hidden="true" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--amber-light)' }}>
                  Google Drive Archive
                </span>
                <span style={{ padding: '0.1rem 0.5rem', borderRadius: 'var(--r-full)', background: 'rgba(255,255,255,0.12)', color: '#e2e8f0', fontSize: '0.65rem', fontWeight: 600 }}>
                  Shared Folder
                </span>
              </div>
              <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: '#fff', marginBottom: '0.25rem' }}>
                Complete Placement Preparation Drive
              </h2>
              <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.72)', maxWidth: 560, lineHeight: 1.55 }}>
                Browse all 22 verified documents below, or open the shared Google Drive folder to access
                the raw repository in one place.
              </p>
            </div>
          </div>

          <a
            href={DRIVE_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => tracker.trackDownload('Complete Placement Drive Folder', 'Archive', 'Folder')}
            className="btn btn-amber btn-sm"
            aria-label="Open Google Drive folder in a new tab"
          >
            <span>Open Drive Folder</span>
            <ExternalLink style={{ width: 14, height: 14 }} aria-hidden="true" />
          </a>
        </div>

        {/* Search + Category Filter Section */}
        <div className="card" style={{ padding: '1.125rem 1.25rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="search-bar" style={{ padding: '0.35rem 0.5rem 0.35rem 0.875rem', boxShadow: 'none' }}>
            <Search style={{ width: 17, height: 17, color: 'var(--text-400)', flexShrink: 0, marginRight: '0.625rem' }} aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                updateFilters({ search: val });
                if (val.trim().length >= 2) {
                  tracker.trackSearch(val.trim(), 'materials');
                }
              }}
              placeholder="Search by topic, subject, language (e.g., DSA, Java, SQL, Aptitude, Leetcode)..."
              aria-label="Search notes"
              style={{ padding: '0.4rem 0' }}
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  updateFilters({ search: '' });
                }}
                className="btn-ghost"
                style={{ padding: '0.35rem', borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                aria-label="Clear search"
              >
                <X style={{ width: 15, height: 15 }} />
              </button>
            )}
          </div>

          {/* Category Filter Chips */}
          <div style={{ overflowX: 'auto', paddingBottom: 2 }} className="no-scrollbar" role="group" aria-label="Filter by subject">
            <div className="filter-tabs" style={{ flexWrap: 'nowrap' }}>
              {CATEGORIES.map((cat) => {
                const active =
                  (!selectedCategory && cat === 'All Notes') || selectedCategory === cat;
                const count = categoryCounts[cat] || 0;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      const next = cat === 'All Notes' ? '' : cat;
                      setSelectedCategory(next);
                      updateFilters({ category: next });
                    }}
                    aria-pressed={active}
                    className={`filter-tab${active ? ' active' : ''}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
                  >
                    <span>{cat}</span>
                    <span style={{
                      fontSize: '0.65rem',
                      padding: '0.05rem 0.4rem',
                      borderRadius: 'var(--r-full)',
                      background: active ? 'rgba(255,255,255,0.18)' : 'var(--bg-subtle)',
                      color: active ? '#fff' : 'var(--text-500)',
                    }}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Results Meta Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem', color: 'var(--text-500)', fontWeight: 500, marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span>
            Showing <strong style={{ color: 'var(--text-900)' }}>{filteredNotes.length}</strong> of{' '}
            <strong style={{ color: 'var(--text-900)' }}>{VERIFIED_DRIVE_NOTES.length}</strong>{' '}
            individual notes from Yash Lakhani&apos;s Google Drive
            {selectedCategory && selectedCategory !== 'All Notes' && (
              <>
                {' '}in &ldquo;<strong style={{ color: 'var(--blue)' }}>{selectedCategory}</strong>&rdquo;
              </>
            )}
          </span>

          {hasFilters && (
            <button
              onClick={handleClearFilters}
              style={{ color: 'var(--blue)', fontWeight: 600, fontSize: '0.8125rem', cursor: 'pointer' }}
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Individual Notes Grid */}
        {filteredNotes.length > 0 ? (
          <div className="notes-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: '1.25rem' }}>
            {filteredNotes.map((note) => {
              const colorConfig =
                CATEGORY_COLORS[note.category] || CATEGORY_COLORS['DSA & Problem Solving'];
              const viewUrl = `https://drive.google.com/file/d/${note.driveId}/view?usp=sharing`;
              const downloadUrl = `https://drive.google.com/uc?export=download&id=${note.driveId}`;

              return (
                <article
                  key={note.id}
                  className="card card-interactive"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}
                >
                  <div style={{ padding: '1.375rem 1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.875rem' }}>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${colorConfig.badge}`}>
                        {note.category}
                      </span>
                      <span className="mono" style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-500)', background: 'var(--bg-subtle)', padding: '0.15rem 0.45rem', borderRadius: 'var(--r-sm)', border: '1px solid var(--border-light)', flexShrink: 0 }}>
                        PDF
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.625rem' }}>
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 ${colorConfig.iconBg}`}>
                        <FileText style={{ width: 17, height: 17 }} aria-hidden="true" />
                      </div>
                      <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-900)', lineHeight: 1.35 }}>
                        {note.title}
                      </h3>
                    </div>

                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-500)', lineHeight: 1.6, marginBottom: '0.875rem' }}>
                      {note.description}
                    </p>

                    {note.tags && note.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.875rem' }}>
                        {note.tags.map((tag) => (
                          <span
                            key={tag}
                            style={{ fontSize: '0.6875rem', fontWeight: 500, background: 'var(--bg-section)', color: 'var(--text-500)', padding: '0.15rem 0.45rem', borderRadius: 'var(--r-sm)', border: '1px solid var(--border-light)' }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mono" style={{ fontSize: '0.6875rem', color: 'var(--text-400)', borderTop: '1px solid var(--border-light)', paddingTop: '0.625rem', display: 'flex', alignItems: 'center', gap: '0.35rem', overflow: 'hidden' }}>
                      <span style={{ color: 'var(--text-300)' }}>File:</span>
                      <span style={{ color: 'var(--text-500)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{note.fileName}</span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div style={{ padding: '0.75rem 1.5rem', background: 'var(--bg-section)', borderTop: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => setPreviewNote(note)}
                      className="btn btn-navy btn-sm"
                      style={{ flex: 1, justifyContent: 'center', fontSize: '0.75rem' }}
                      title="Preview this note inside the website"
                    >
                      <Eye style={{ width: 14, height: 14 }} aria-hidden="true" />
                      <span>Preview</span>
                    </button>

                    <a
                      href={viewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ background: '#fff', fontSize: '0.75rem' }}
                      title="Open in Google Drive"
                      aria-label={`Open ${note.title} in Google Drive`}
                    >
                      <ExternalLink style={{ width: 14, height: 14, color: 'var(--blue)' }} aria-hidden="true" />
                      <span className="hide-mobile">Drive</span>
                    </a>

                    <a
                      href={downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                      style={{ background: '#fff', padding: '0.375rem 0.5rem' }}
                      title="Download PDF directly"
                      aria-label={`Download ${note.title}`}
                    >
                      <Download style={{ width: 14, height: 14 }} aria-hidden="true" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={FolderOpen}
            title="No notes match your search"
            description="Try searching for a different keyword or choose another category from the filters above."
            actionLabel="Reset all filters"
            onAction={handleClearFilters}
          />
        )}
      </div>

      {/* In-App Google Drive PDF Preview Modal */}
      {previewNote && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(13,24,41,0.7)', backdropFilter: 'blur(4px)', padding: '1rem' }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          onClick={() => setPreviewNote(null)}
        >
          <div
            className="card"
            style={{ width: '100%', maxWidth: 1024, height: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: 'var(--shadow-xl)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', background: 'var(--bg-section)', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                <div style={{ width: 34, height: 34, borderRadius: 'var(--r-md)', background: 'var(--blue-50)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText style={{ width: 17, height: 17 }} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h3
                    id="preview-modal-title"
                    style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-900)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                  >
                    {previewNote.title}
                  </h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-500)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{previewNote.fileName}</p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                <a
                  href={`https://drive.google.com/file/d/${previewNote.driveId}/view?usp=sharing`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ background: '#fff', fontSize: '0.75rem' }}
                >
                  <ExternalLink style={{ width: 14, height: 14, color: 'var(--blue)' }} />
                  <span className="hide-mobile">Open in Drive</span>
                </a>
                <a
                  href={`https://drive.google.com/uc?export=download&id=${previewNote.driveId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-navy btn-sm"
                  style={{ fontSize: '0.75rem' }}
                >
                  <Download style={{ width: 14, height: 14 }} />
                  <span className="hide-mobile">Download</span>
                </a>
                <button
                  onClick={() => setPreviewNote(null)}
                  className="btn-ghost"
                  style={{ padding: '0.4rem', borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  aria-label="Close preview"
                >
                  <X style={{ width: 20, height: 20 }} />
                </button>
              </div>
            </div>

            <div style={{ flex: 1, background: 'var(--bg-subtle)', position: 'relative' }}>
              <iframe
                src={`https://drive.google.com/file/d/${previewNote.driveId}/preview`}
                title={`Preview of ${previewNote.title}`}
                style={{ width: '100%', height: '100%', border: 0 }}
                allow="autoplay"
              />
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (min-width: 640px)  { .notes-grid { grid-template-columns: repeat(2, 1fr) !important; } }
        @media (min-width: 1024px) { .notes-grid { grid-template-columns: repeat(3, 1fr) !important; } }
      `}</style>
    </div>
  );
};

export default LearningMaterialPage;
