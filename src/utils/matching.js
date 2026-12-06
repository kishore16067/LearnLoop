/**
 * Simple peer matching engine based on skill overlap.
 * No external AI or complex algorithms required.
 */

/**
 * Find other students who can teach what the current student wants to learn
 */
export function getRecommendedTutors(currentStudent, allStudents = []) {
  if (!currentStudent || !Array.isArray(allStudents)) return []

  const wants = (currentStudent.wantsToLearn || []).map(s => s.toLowerCase().trim())

  return allStudents
    .filter(other => other.id !== currentStudent.id)
    .map(other => {
      const teaches = other.canTeach || []
      const matchedSkills = teaches.filter(skill =>
        wants.includes(skill.toLowerCase().trim())
      )
      return {
        ...other,
        matchedSkills,
        matchCount: matchedSkills.length,
      }
    })
    .filter(student => student.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount || b.rating - a.rating)
}

/**
 * Find other students who want to learn what the current student can teach
 */
export function getInterestedLearners(currentStudent, allStudents = []) {
  if (!currentStudent || !Array.isArray(allStudents)) return []

  const canTeach = (currentStudent.canTeach || []).map(s => s.toLowerCase().trim())

  return allStudents
    .filter(other => other.id !== currentStudent.id)
    .map(other => {
      const otherWants = other.wantsToLearn || []
      const matchedSkills = otherWants.filter(skill =>
        canTeach.includes(skill.toLowerCase().trim())
      )
      return {
        ...other,
        matchedSkills,
        matchCount: matchedSkills.length,
      }
    })
    .filter(student => student.matchCount > 0)
    .sort((a, b) => b.matchCount - a.matchCount)
}

/**
 * Filter students by a selected skill tag
 */
export function filterStudentsBySkill(students = [], skillName = '', mode = 'teach') {
  if (!skillName || skillName === 'All') return students

  const target = skillName.toLowerCase().trim()

  return students.filter(student => {
    const teaches = (student.canTeach || []).some(s => s.toLowerCase().trim() === target)
    const learns = (student.wantsToLearn || []).some(s => s.toLowerCase().trim() === target)

    if (mode === 'teach') return teaches
    if (mode === 'learn') return learns
    return teaches || learns
  })
}

/**
 * Text search across students by name, bio, or skills
 */
export function searchStudents(students = [], query = '') {
  if (!query || !query.trim()) return students

  const q = query.toLowerCase().trim()

  return students.filter(student => {
    const matchName = (student.name || '').toLowerCase().includes(q)
    const matchBio = (student.bio || '').toLowerCase().includes(q)
    const matchTeach = (student.canTeach || []).some(s => s.toLowerCase().includes(q))
    const matchLearn = (student.wantsToLearn || []).some(s => s.toLowerCase().includes(q))

    return matchName || matchBio || matchTeach || matchLearn
  })
}

/**
 * Extract an alphabetically sorted list of unique skills
 */
export function getAllUniqueSkills(students = []) {
  const set = new Set()
  students.forEach((s) => {
    const teach = s.canTeach || []
    const learn = s.wantsToLearn || []
    teach.forEach((skill) => set.add(skill))
    learn.forEach((skill) => set.add(skill))
  })
  return Array.from(set).sort()
}
