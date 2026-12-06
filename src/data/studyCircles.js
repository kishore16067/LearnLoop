import { DEMO_STUDENTS } from './students'
import { formatDisplayDateWithWeekday, getRelativeDateISO } from '../utils/dates'

const avatarById = Object.fromEntries(DEMO_STUDENTS.map((s) => [s.id, s.avatar]))

export function createInitialStudyCircles(baseDate = new Date()) {
  const circles = [
    {
      id: 'circle-1',
      name: 'Data Structures & Algorithms',
      topic: 'DSA & Competitive Coding',
      category: 'Computer Science',
      description: 'Weekly peer practice sessions solving algorithmic problems on trees, dynamic programming, and graphs.',
      image: 'https://images.unsplash.com/photo-1516116211227-bbc13c749b5c?w=400&auto=format&fit=crop&q=80',
      baseOtherMembers: 15,
      members: ['aanya', 'rohan', 'arjun'],
      nextSession: {
        dateISO: getRelativeDateISO(2, baseDate),
        date: formatDisplayDateWithWeekday(getRelativeDateISO(2, baseDate)),
        time: '06:00 PM - 07:30 PM',
        topic: 'Graph Traversals (BFS/DFS) & Shortest Path',
        hostName: 'Aanya Sharma',
      },
      tags: ['Trees', 'Graphs', 'Dynamic Programming', 'LeetCode'],
      accentColor: 'from-violet-600 to-indigo-600',
    },
    {
      id: 'circle-2',
      name: 'Java Programming Club',
      topic: 'Enterprise Java & Spring Core',
      category: 'Software Engineering',
      description: 'Collaborative study group dissecting OOP patterns, concurrency, collections framework, and clean code principles.',
      image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&auto=format&fit=crop&q=80',
      baseOtherMembers: 12,
      members: ['aanya', 'kabir'],
      nextSession: {
        dateISO: getRelativeDateISO(3, baseDate),
        date: formatDisplayDateWithWeekday(getRelativeDateISO(3, baseDate)),
        time: '04:00 PM - 05:30 PM',
        topic: 'Multithreading & Executor Framework',
        hostName: 'Aanya Sharma',
      },
      tags: ['Java 21', 'OOP', 'Spring Boot', 'Multithreading'],
      accentColor: 'from-amber-600 to-orange-600',
    },
    {
      id: 'circle-3',
      name: 'Web Development Beginners',
      topic: 'Modern Frontend & Web Standards',
      category: 'Frontend Engineering',
      description: 'Learn modern web fundamentals: HTML5 semantic markup, modern CSS layouts, JavaScript DOM, and React component state.',
      image: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=400&auto=format&fit=crop&q=80',
      baseOtherMembers: 20,
      members: ['arjun', 'meera'],
      nextSession: {
        dateISO: getRelativeDateISO(4, baseDate),
        date: formatDisplayDateWithWeekday(getRelativeDateISO(4, baseDate)),
        time: '11:00 AM - 12:30 PM',
        topic: 'Building Responsive Dashboards with Tailwind',
        hostName: 'Arjun Rao',
      },
      tags: ['React', 'Tailwind CSS', 'JavaScript', 'Responsive UI'],
      accentColor: 'from-blue-600 to-cyan-600',
    },
    {
      id: 'circle-4',
      name: 'Mathematics Study Circle',
      topic: 'Engineering Math & Discrete Systems',
      category: 'Applied Mathematics',
      description: 'Peer problem solving focusing on linear algebra, probability distributions, matrix computations, and calculus theorems.',
      image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&auto=format&fit=crop&q=80',
      baseOtherMembers: 10,
      members: ['rohan'],
      nextSession: {
        dateISO: getRelativeDateISO(5, baseDate),
        date: formatDisplayDateWithWeekday(getRelativeDateISO(5, baseDate)),
        time: '03:00 PM - 04:30 PM',
        topic: 'Eigenvectors, SVD & PCA Applications',
        hostName: 'Rohan Mehta',
      },
      tags: ['Linear Algebra', 'Probability', 'Calculus', 'Discrete Math'],
      accentColor: 'from-emerald-600 to-teal-600',
    },
    {
      id: 'circle-5',
      name: 'Database Fundamentals',
      topic: 'Relational Architecture & NoSQL Concepts',
      category: 'Data Engineering',
      description: 'Group discussions and live coding on schema design, query indexing, ACID transactions, and storage engines.',
      image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=400&auto=format&fit=crop&q=80',
      baseOtherMembers: 14,
      members: ['kabir', 'aanya'],
      nextSession: {
        dateISO: getRelativeDateISO(6, baseDate),
        date: formatDisplayDateWithWeekday(getRelativeDateISO(6, baseDate)),
        time: '05:00 PM - 06:30 PM',
        topic: 'Indexing Strategies: B-Tree vs Hash Indexes',
        hostName: 'Kabir Khan',
      },
      tags: ['SQL', 'PostgreSQL', 'Normalization', 'Indexing'],
      accentColor: 'from-purple-600 to-pink-600',
    },
  ]

  return circles.map((c) => ({
    ...c,
    memberCount: c.baseOtherMembers + c.members.length,
    memberAvatars: c.members.map((id) => avatarById[id]).filter(Boolean),
  }))
}

export const INITIAL_STUDY_CIRCLES = createInitialStudyCircles()
