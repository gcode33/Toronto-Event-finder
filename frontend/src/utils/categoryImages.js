const CATEGORY_IMAGE_MAP = {
  'music': 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81a?auto=format&fit=crop&w=900&q=80',
  'festival': 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
  'food': 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
  'sports': 'https://images.unsplash.com/photo-1461897104016-0b3b00cc81ee?auto=format&fit=crop&w=900&q=80',
  'community': 'https://images.unsplash.com/photo-1524383160784-8b5d51d6f2cc?auto=format&fit=crop&w=900&q=80',
  'arts/exhibits': 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
  'art': 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80',
  'film': 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=80',
  'theatre': 'https://images.unsplash.com/photo-1523779105320-d1cd346ff52d?auto=format&fit=crop&w=900&q=80',
  'dance': 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?auto=format&fit=crop&w=900&q=80',
  'family': 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=900&q=80',
  'outdoor': 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80',
  'markets': 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=900&q=80',
  'education': 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80'
}

const DEFAULT_CATEGORY_IMAGE = 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80'

const getCategoryArray = (category) => {
  if (!category) return []
  if (Array.isArray(category)) return category
  if (typeof category === 'string') {
    try {
      const parsed = JSON.parse(category)
      if (Array.isArray(parsed)) return parsed
    } catch {
      return [category]
    }
    return [category]
  }
  return []
}

const getCategoryImage = (category) => {
  const categories = getCategoryArray(category)
  if (categories.length === 0) return DEFAULT_CATEGORY_IMAGE

  for (const rawCategory of categories) {
    if (!rawCategory) continue
    const key = rawCategory.toString().toLowerCase().trim()

    if (CATEGORY_IMAGE_MAP[key]) {
      return CATEGORY_IMAGE_MAP[key]
    }

    const simplifiedKey = key.replace(/\s+/g, ' ')
    if (CATEGORY_IMAGE_MAP[simplifiedKey]) {
      return CATEGORY_IMAGE_MAP[simplifiedKey]
    }

    const firstSegment = simplifiedKey.split('/')[0]
    if (CATEGORY_IMAGE_MAP[firstSegment]) {
      return CATEGORY_IMAGE_MAP[firstSegment]
    }
  }

  const fallbackSeed = encodeURIComponent(categories[0].toString().toLowerCase())
  return `https://picsum.photos/seed/${fallbackSeed}/900/600`
}

export {
  CATEGORY_IMAGE_MAP,
  DEFAULT_CATEGORY_IMAGE,
  getCategoryArray,
  getCategoryImage
}

