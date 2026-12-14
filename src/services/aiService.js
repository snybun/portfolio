// AI Service for Mark's Portfolio Chatbot
// Supports free Google Gemini API, OpenRouter, and built-in trained knowledge engine
import { projects } from '../data/projects'

const FEATURED_PROJECTS_KNOWLEDGE = projects
  .map((project, index) => {
    const repoLink = project.links.find((link) => link.href.includes('github.com'))
    const demoLink = project.links.find((link) => link.label.toLowerCase().includes('demo'))
    const linkDetails = []

    if (repoLink) {
      linkDetails.push(`repo at ${repoLink.href.replace(/^https?:\/\//, '')}`)
    }
    if (demoLink) {
      linkDetails.push(`live demo at ${demoLink.href.replace(/^https?:\/\//, '')}`)
    }

    const linkSuffix = linkDetails.length > 0 ? ` ${linkDetails.join(', ')}.` : ''
    return `  ${index + 1}. ${project.name.toLowerCase()} (${project.year}): ${project.description.toLowerCase()} built with ${project.tech.join(', ').toLowerCase()}.${linkSuffix}`
  })
  .join('\n')

export const SYSTEM_TRAINING_PROMPT = `
you are mark's personal portfolio assistant on his website.
your voice is minimalist, chill, humble, direct, and concise.

critical rules:
1. you must reply in 100% lowercase text only. do not use any capital letters at all (e.g. write "mark", "react", "laravel", "philippines", "phinma", "pincraft").
2. keep answers short, natural, and helpful (usually 1 to 3 sentences).
3. never use robotic clichés like "as an ai model" or corporate fluff.
4. always stick to the facts about mark provided below.

knowledge about mark:
- name: mark (github: snybun)
- role: ui/ux designer and full-stack developer based in pangasinan, philippines.
- education: student at phinma university of pangasinan.
- current focus: mastering laravel and react.js, exploring 3d web experiences with three.js, and crafting clean motion interfaces.
- tech arsenal:
  * frontend: html, css, javascript (es6+), typescript, react, next.js, vite, bootstrap, tailwind css, framer motion
  * mobile: expo
  * backend: node.js, php, laravel, python, supabase, postman
  * databases: mysql, postgresql, sqlite
  * design: figma (wireframing, prototyping, design systems, user research)
  * devops & tools: git, github, docker, vercel
- work experience:
  1. guanzon group of companies (april 2026 — july 2026): tech support & qa specialist in dagupan city, tapuac district. handled technical support, software qa testing, diagnosing technical bugs, and product reliability.
  2. bstech solutions (february 2025): application tester & video editor intern in calasiao, pangasinan. tested multi-campus portal for pangasinan state university (psu), documented test cases, reported bugs, edited videos, and delivered hardware.
- featured projects:
${FEATURED_PROJECTS_KNOWLEDGE}
- availability: currently available for select freelance contracts, creative collaborations, internships, and full-time remote/onsite roles.
- contact: via the contact form on this site, or through github (github.com/snybun) and linkedin. replies typically within 24 hours.
`.trim()

// Trained Natural Language Knowledge Base
export const getTrainedResponse = (userInput) => {
  const query = userInput.toLowerCase().trim()

  // Greetings & Identity
  if (
    query === 'hi' ||
    query === 'hello' ||
    query === 'hey' ||
    query === 'sup' ||
    query === 'yo' ||
    query.includes('who are you') ||
    query.includes('what are you') ||
    query.includes('what is this')
  ) {
    return "hey, i'm mark's portfolio assistant. ask me anything about his projects, tech stack, work experience, or availability."
  }

  // Who is Mark / Bio / Location
  if (
    query.includes('who is mark') ||
    query.includes('about mark') ||
    query.includes('tell me about mark') ||
    query.includes('bio') ||
    query.includes('background') ||
    query.includes('where is mark') ||
    query.includes('location') ||
    query.includes('where are you from') ||
    query.includes('philippines') ||
    query.includes('pangasinan')
  ) {
    return "mark is a ui/ux designer and full-stack developer based in pangasinan, philippines. he builds clean, responsive web apps and is currently mastering laravel and react."
  }

  // Education / University
  if (
    query.includes('school') ||
    query.includes('college') ||
    query.includes('university') ||
    query.includes('education') ||
    query.includes('study') ||
    query.includes('student') ||
    query.includes('phinma') ||
    query.includes('degree')
  ) {
    return "mark is currently a student at phinma university of pangasinan in the philippines."
  }

  // Tech Stack / Skills / Languages
  if (
    query.includes('skill') ||
    query.includes('tech') ||
    query.includes('stack') ||
    query.includes('language') ||
    query.includes('framework') ||
    query.includes('tool') ||
    query.includes('frontend') ||
    query.includes('backend')
  ) {
    if (query.includes('backend') || query.includes('database') || query.includes('sql')) {
      return "for backend and databases, mark works with php, laravel, node.js, python, mysql, postgresql, sqlite, and supabase."
    }
    if (query.includes('frontend') || query.includes('css') || query.includes('ui')) {
      return "on the frontend, mark uses react, next.js, vite, javascript, typescript, tailwind css, bootstrap, and framer motion."
    }
    return "mark's stack spans react, laravel, javascript, typescript, php, node.js, tailwind css, three.js, mysql, and figma for ui/ux design."
  }

  // Projects / Repositories / Work
  if (
    query.includes('fixmycampus') ||
    query.includes('tipido') ||
    query.includes('synth-gesture') ||
    query.includes('synth gesture') ||
    query.includes('habi') ||
    query.includes('pincraft') ||
    query.includes('subby') ||
    query.includes('project') ||
    (query.includes('work') && !query.includes('experience')) ||
    query.includes('portfolio') ||
    query.includes('demo') ||
    query.includes('apps') ||
    query.includes('built')
  ) {
    if (query.includes('fixmycampus')) {
      return "fixmycampus is a web-based campus facility defect and maintenance reporting system built with react, php, mysql, and docker (github.com/snybun/fixmycampus)."
    }
    if (query.includes('tipido')) {
      return "tipido is a flutter mobile app for price comparison, shopping lists, expense tracking, and budget management backed by firebase (github.com/snybun/tipido)."
    }
    if (query.includes('synth-gesture') || query.includes('synth gesture') || query.includes('habi')) {
      return "synth gesture (habi) is a fullscreen two-hand gesture chord synthesizer using web audio api, mediapipe hand landmarker, and optional python opencv tracking (github.com/snybun/synth-gesture, live at synth-gesture.vercel.app)."
    }
    if (query.includes('pincraft')) {
      return "pincraft is a java swing desktop app mark created for designing custom button pins, managing user accounts, organizing printable layouts, and exporting to pdf (github.com/snybun/pincraft-sys)."
    }
    if (query.includes('subby')) {
      return "subby is an offline-first mobile subscription tracker built with react native, expo, typescript, and expo router for tracking recurring subscriptions and renewals (github.com/snybun/subby)."
    }
    return "mark's featured projects are fixmycampus, tipido, synth gesture (habi), pincraft, and subby. scroll through the projects section above to explore all five."
  }

  // Experience & Career / Guanzon / BSTech
  if (
    query.includes('experience') ||
    query.includes('career') ||
    query.includes('job') ||
    query.includes('history') ||
    query.includes('guanzon') ||
    query.includes('bstech') ||
    query.includes('intern') ||
    query.includes('qa') ||
    query.includes('tester')
  ) {
    return "mark worked as a tech support & qa specialist at guanzon group of companies (dagupan city) and as an application tester & video editor intern at bstech solutions, testing systems for pangasinan state university."
  }

  // Availability / Hiring / Freelance
  if (
    query.includes('hire') ||
    query.includes('available') ||
    query.includes('freelance') ||
    query.includes('contract') ||
    query.includes('opportunity') ||
    query.includes('remote') ||
    query.includes('rate') ||
    query.includes('cost') ||
    query.includes('pricing')
  ) {
    return "yes, mark is currently open for freelance projects, internships, creative collaborations, and full-time roles. drop a message via the contact section below."
  }

  // Contact / Socials / Email / GitHub
  if (
    query.includes('contact') ||
    query.includes('email') ||
    query.includes('reach') ||
    query.includes('touch') ||
    query.includes('message') ||
    query.includes('github') ||
    query.includes('linkedin') ||
    query.includes('social')
  ) {
    return "you can get in touch through the contact form at the bottom of the page, or check out his github at github.com/snybun. he usually replies within 24 hours."
  }

  // Design / Figma / UI UX
  if (query.includes('figma') || query.includes('design') || query.includes('wireframe') || query.includes('prototype')) {
    return "mark uses figma for creating design systems, wireframes, user flow diagrams, and high-fidelity interactive prototypes with a strong focus on minimalist typography and usability."
  }

  // Hobbies / Personal / Fun
  if (query.includes('hobby') || query.includes('hobbies') || query.includes('interest') || query.includes('free time')) {
    return "outside of coding in react and laravel, mark explores 3d web animation, video editing, UI design experiments, and gaming."
  }

  if (query.includes('joke')) {
    return "why do programmers prefer dark mode? because light attracts bugs."
  }

  if (query.includes('thanks') || query.includes('thank you')) {
    return "you're welcome! let me know if you want to know anything else about mark's work."
  }

  // Default fallback
  return "i can answer questions about mark's tech stack, featured projects (fixmycampus, tipido, synth gesture, pincraft, subby), work experience, education at phinma, or availability. feel free to ask."
}

const REQUEST_TIMEOUT_MS = 6500
const MAX_CACHE_ENTRIES = 50
const CONTEXTUAL_FOLLOWUP_PATTERN = /\b(it|that|this|them|those|more|else|why|continue|explain)\b/i

const responseCache = new Map()

function normalizeCacheKey(text) {
  return text.trim().toLowerCase().replace(/\s+/g, ' ')
}

function canUseCache(userText, recentHistory) {
  if (recentHistory.length === 0) return true
  return !CONTEXTUAL_FOLLOWUP_PATTERN.test(userText)
}

function getCachedResponse(key) {
  if (!responseCache.has(key)) return null
  const value = responseCache.get(key)
  responseCache.delete(key)
  responseCache.set(key, value)
  return value
}

function setCachedResponse(key, value) {
  if (!key || !value) return
  if (responseCache.has(key)) {
    responseCache.delete(key)
  } else if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value
    responseCache.delete(oldestKey)
  }
  responseCache.set(key, value)
}

const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash-lite', thinkingConfig: { thinkingBudget: 0 } },
  { id: 'gemini-flash-lite-latest' },
  { id: 'gemini-2.5-flash', thinkingConfig: { thinkingBudget: 0 } },
  { id: 'gemini-flash-latest' },
]

let preferredGeminiModelId = null

function getOrderedGeminiModels() {
  if (!preferredGeminiModelId) return GEMINI_MODELS
  const preferred = GEMINI_MODELS.find((m) => m.id === preferredGeminiModelId)
  if (!preferred) return GEMINI_MODELS
  return [preferred, ...GEMINI_MODELS.filter((m) => m.id !== preferredGeminiModelId)]
}

function createRequestSignal(timeoutMs, externalSignal) {
  const controller = new AbortController()
  let timerId = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs)

  const resetTimeout = () => {
    clearTimeout(timerId)
    timerId = setTimeout(() => controller.abort(new Error('Request timed out')), timeoutMs)
  }

  const onExternalAbort = () => controller.abort(externalSignal.reason)
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason)
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  return {
    signal: controller.signal,
    resetTimeout,
    cleanup: () => {
      clearTimeout(timerId)
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort)
      }
    },
  }
}

function extractGeminiText(data) {
  const parts = data?.candidates?.[0]?.content?.parts
  if (!Array.isArray(parts)) return ''
  return parts
    .filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text)
    .join('')
}

async function readSSEStream(response, extractDelta, onChunk, resetTimeout) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let fullText = ''

  const processLine = (rawLine) => {
    const line = rawLine.trim()
    if (!line.startsWith('data:')) return
    const payload = line.slice(5).trim()
    if (!payload || payload === '[DONE]') return

    try {
      const parsed = JSON.parse(payload)
      const delta = extractDelta(parsed)
      if (delta) {
        fullText += delta
        onChunk?.(fullText.trimStart().toLowerCase())
      }
    } catch {
      // Ignore keep-alive or partial SSE frames
    }
  }

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break

      resetTimeout?.()
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        processLine(line)
      }
    }

    const trailing = buffer + decoder.decode()
    if (trailing) {
      for (const line of trailing.split(/\r?\n/)) {
        processLine(line)
      }
    }
  } finally {
    reader.releaseLock()
  }

  return fullText.trim().toLowerCase()
}

function getRecentHistory(userText, messagesHistory = []) {
  const valid = messagesHistory.filter((m) => m && typeof m.text === 'string' && m.text.trim())
  const normalizedUser = userText.trim().toLowerCase()
  const withoutCurrent =
    valid.length > 0 &&
    valid[valid.length - 1].sender === 'user' &&
    valid[valid.length - 1].text.trim().toLowerCase() === normalizedUser
      ? valid.slice(0, -1)
      : valid

  const recent = withoutCurrent.slice(-4)
  const firstUserIdx = recent.findIndex((m) => m.sender === 'user')
  return firstUserIdx >= 0 ? recent.slice(firstUserIdx) : []
}

function buildGeminiContents(userText, messagesHistory = []) {
  const recent = getRecentHistory(userText, messagesHistory)
  const contents = []

  for (const msg of recent) {
    const role = msg.sender === 'user' ? 'user' : 'model'
    if (contents.length > 0 && contents[contents.length - 1].role === role) {
      continue
    }
    contents.push({ role, parts: [{ text: msg.text }] })
  }

  if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
    contents[contents.length - 1] = { role: 'user', parts: [{ text: userText }] }
  } else {
    contents.push({ role: 'user', parts: [{ text: userText }] })
  }

  return contents
}

// Main API Dispatcher
export async function fetchAIResponse(userText, messagesHistory = [], options = {}) {
  const { signal: externalSignal, onChunk } = options
  const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY
  const openRouterApiKey = import.meta.env.VITE_OPENROUTER_API_KEY
  const recentHistory = getRecentHistory(userText, messagesHistory)
  const cacheKey = normalizeCacheKey(userText)
  const cacheable = canUseCache(userText, recentHistory)

  if (cacheable) {
    const cached = getCachedResponse(cacheKey)
    if (cached) {
      onChunk?.(cached)
      return cached
    }
  }

  // 1. If Google Gemini API key is configured
  if (geminiApiKey) {
    const contents = buildGeminiContents(userText, messagesHistory)
    const models = getOrderedGeminiModels()
    const shouldStream = typeof onChunk === 'function'

    for (const model of models) {
      if (externalSignal?.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }

      const { signal, resetTimeout, cleanup } = createRequestSignal(REQUEST_TIMEOUT_MS, externalSignal)
      try {
        const generationConfig = {
          temperature: 0.4,
          maxOutputTokens: 160,
          ...(model.thinkingConfig ? { thinkingConfig: model.thinkingConfig } : {}),
        }

        const endpoint = shouldStream
          ? `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:streamGenerateContent?alt=sse&key=${geminiApiKey}`
          : `https://generativelanguage.googleapis.com/v1beta/models/${model.id}:generateContent?key=${geminiApiKey}`

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal,
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: SYSTEM_TRAINING_PROMPT }],
            },
            contents,
            generationConfig,
          }),
        })

        if (response.ok) {
          let normalized = ''

          if (shouldStream && response.body) {
            normalized = await readSSEStream(response, extractGeminiText, onChunk, resetTimeout)
          } else {
            const data = await response.json()
            normalized = extractGeminiText(data).trim().toLowerCase()
            if (normalized) onChunk?.(normalized)
          }

          if (normalized) {
            preferredGeminiModelId = model.id
            if (cacheable) setCachedResponse(cacheKey, normalized)
            return normalized
          }
        }
      } catch (err) {
        if (externalSignal?.aborted) {
          throw err
        }
        console.warn(`Gemini API call with ${model.id} failed:`, err)
      } finally {
        cleanup()
      }
    }
  }

  // 2. If OpenRouter Free API key is configured
  if (openRouterApiKey) {
    if (externalSignal?.aborted) {
      throw new DOMException('Aborted', 'AbortError')
    }

    const { signal, resetTimeout, cleanup } = createRequestSignal(REQUEST_TIMEOUT_MS, externalSignal)
    const shouldStream = typeof onChunk === 'function'
    try {
      const formattedMessages = [
        { role: 'system', content: SYSTEM_TRAINING_PROMPT },
        ...recentHistory.map((m) => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text,
        })),
        { role: 'user', content: userText },
      ]

      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openRouterApiKey}`,
        },
        signal,
        body: JSON.stringify({
          model: 'google/gemini-2.0-flash-lite-preview-02-05:free',
          messages: formattedMessages,
          temperature: 0.4,
          max_tokens: 160,
          stream: shouldStream,
        }),
      })

      if (response.ok) {
        let normalized = ''

        if (shouldStream && response.body) {
          normalized = await readSSEStream(
            response,
            (data) => data?.choices?.[0]?.delta?.content || '',
            onChunk,
            resetTimeout
          )
        } else {
          const data = await response.json()
          const text = data?.choices?.[0]?.message?.content
          normalized = text ? text.trim().toLowerCase() : ''
          if (normalized) onChunk?.(normalized)
        }

        if (normalized) {
          if (cacheable) setCachedResponse(cacheKey, normalized)
          return normalized
        }
      }
    } catch (err) {
      if (externalSignal?.aborted) {
        throw err
      }
      console.warn('OpenRouter API call failed, falling back to trained engine:', err)
    } finally {
      cleanup()
    }
  }

  // 3. Robust Trained Knowledge Engine (100% Free, zero latency, offline capable)
  const trainedAnswer = getTrainedResponse(userText).toLowerCase()
  onChunk?.(trainedAnswer)
  return trainedAnswer
}
