import http from 'node:http'
import { URL } from 'node:url'

const PORT = Number(process.env.PORT || 3001)
const TOKEN = 'postman-final-token'

const initialTickets = [
  {
    id: 1,
    title: 'No puedo iniciar sesion',
    description: 'El usuario recibe 401 aunque las credenciales son correctas.',
    status: 'open',
    priority: 'high',
    requesterEmail: 'ana.qa@example.com',
    assignee: null,
    tags: ['auth', 'login'],
    createdAt: '2026-05-01T10:00:00.000Z',
    updatedAt: '2026-05-01T10:00:00.000Z',
  },
  {
    id: 2,
    title: 'El reporte tarda demasiado',
    description: 'El endpoint de reportes supera los 3 segundos en horarios pico.',
    status: 'in_progress',
    priority: 'medium',
    requesterEmail: 'soporte@example.com',
    assignee: 'Juan',
    tags: ['performance', 'reports'],
    createdAt: '2026-05-02T14:30:00.000Z',
    updatedAt: '2026-05-03T09:15:00.000Z',
  },
  {
    id: 3,
    title: 'Error visual en mobile',
    description: 'El boton principal se corta en pantallas chicas.',
    status: 'resolved',
    priority: 'low',
    requesterEmail: 'ux@example.com',
    assignee: 'Mica',
    tags: ['mobile', 'ui'],
    createdAt: '2026-05-03T11:20:00.000Z',
    updatedAt: '2026-05-04T16:10:00.000Z',
  },
]

let tickets = cloneTickets(initialTickets)
let nextId = 4

const allowedStatuses = ['open', 'in_progress', 'resolved', 'closed']
const allowedPriorities = ['low', 'medium', 'high', 'critical']

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host}`)
    const method = req.method || 'GET'

    if (method === 'OPTIONS') {
      return send(res, 204)
    }

    if (method === 'GET' && url.pathname === '/') {
      return send(res, 200, {
        name: 'Postman Proyecto Final API',
        docs: '/api/final/health',
        port: PORT,
      })
    }

    if (method === 'GET' && url.pathname === '/api/final/health') {
      return send(res, 200, {
        status: 'ok',
        service: 'Postman Desde Cero - Proyecto Final API',
        timestamp: new Date().toISOString(),
      })
    }

    if (method === 'POST' && url.pathname === '/api/final/auth/login') {
      const body = await readJson(req)
      if (!body) return send(res, 400, { error: 'Body JSON requerido' })

      if (body.email !== 'qa@atenea.com' || body.password !== 'postman123') {
        return send(res, 401, { error: 'Credenciales invalidas' })
      }

      return send(res, 200, {
        token: TOKEN,
        user: {
          id: 1,
          name: 'QA Student',
          email: body.email,
          role: 'tester',
        },
      })
    }

    if (url.pathname.startsWith('/api/final/tickets')) {
      if (!hasValidAuth(req)) {
        return send(res, 401, { error: 'Authorization Bearer token requerido' })
      }

      if (url.pathname === '/api/final/tickets') {
        if (method === 'GET') return listTickets(res, url)
        if (method === 'POST') return createTicket(req, res)
        if (method === 'DELETE') return resetTickets(res)
      }

      const match = url.pathname.match(/^\/api\/final\/tickets\/(\d+)$/)
      if (match) {
        const id = Number(match[1])
        if (method === 'GET') return getTicket(res, id)
        if (method === 'PATCH') return updateTicket(req, res, id)
        if (method === 'DELETE') return closeTicket(res, id)
      }
    }

    return send(res, 404, { error: 'Endpoint no encontrado' })
  } catch (error) {
    return send(res, 500, {
      error: 'Error interno del servidor',
      detail: error instanceof Error ? error.message : 'Error desconocido',
    })
  }
})

server.listen(PORT, () => {
  console.log(`Proyecto final API escuchando en http://localhost:${PORT}`)
})

function listTickets(res, url) {
  const status = url.searchParams.get('status')
  const priority = url.searchParams.get('priority')
  const tag = url.searchParams.get('tag')

  const data = tickets.filter((ticket) => {
    if (status && ticket.status !== status) return false
    if (priority && ticket.priority !== priority) return false
    if (tag && !ticket.tags.includes(tag)) return false
    return true
  })

  return send(res, 200, {
    data,
    meta: {
      total: data.length,
      filters: { status, priority, tag },
    },
  })
}

async function createTicket(req, res) {
  const body = await readJson(req)
  const validation = validateCreateTicket(body)
  if (!validation.ok) return send(res, validation.status, { error: validation.error })

  const timestamp = new Date().toISOString()
  const ticket = {
    id: nextId,
    title: validation.value.title,
    description: validation.value.description,
    status: 'open',
    priority: validation.value.priority,
    requesterEmail: validation.value.requesterEmail,
    assignee: validation.value.assignee,
    tags: validation.value.tags,
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  nextId += 1
  tickets.push(ticket)
  return send(res, 201, ticket)
}

function getTicket(res, id) {
  const ticket = tickets.find((item) => item.id === id)
  if (!ticket) return send(res, 404, { error: 'Ticket no encontrado' })

  return send(res, 200, ticket)
}

async function updateTicket(req, res, id) {
  const ticket = tickets.find((item) => item.id === id)
  if (!ticket) return send(res, 404, { error: 'Ticket no encontrado' })

  const body = await readJson(req)
  const validation = validateUpdateTicket(body)
  if (!validation.ok) return send(res, validation.status, { error: validation.error })

  if (ticket.status === 'closed') {
    return send(res, 409, { error: 'No se puede modificar un ticket cerrado' })
  }

  Object.assign(ticket, validation.value, { updatedAt: new Date().toISOString() })
  return send(res, 200, ticket)
}

function closeTicket(res, id) {
  const ticket = tickets.find((item) => item.id === id)
  if (!ticket) return send(res, 404, { error: 'Ticket no encontrado' })

  if (ticket.status !== 'closed') {
    ticket.status = 'closed'
    ticket.updatedAt = new Date().toISOString()
  }

  return send(res, 200, {
    message: 'Ticket cerrado',
    data: ticket,
  })
}

function resetTickets(res) {
  tickets = cloneTickets(initialTickets)
  nextId = 4

  return send(res, 200, {
    message: 'Datos reiniciados',
    data: tickets,
  })
}

function validateCreateTicket(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, status: 400, error: 'Body JSON requerido' }
  }

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  const requesterEmail = typeof body.requesterEmail === 'string' ? body.requesterEmail.trim() : ''
  const priority = typeof body.priority === 'string' ? body.priority : ''

  if (!title) return { ok: false, status: 400, error: 'title es requerido' }
  if (title.length < 5) return { ok: false, status: 400, error: 'title debe tener al menos 5 caracteres' }
  if (!description) return { ok: false, status: 400, error: 'description es requerido' }
  if (!requesterEmail || !isEmail(requesterEmail)) {
    return { ok: false, status: 400, error: 'requesterEmail debe ser un email valido' }
  }
  if (!allowedPriorities.includes(priority)) {
    return { ok: false, status: 400, error: 'priority debe ser low, medium, high o critical' }
  }

  return {
    ok: true,
    value: {
      title,
      description,
      priority,
      requesterEmail,
      assignee: typeof body.assignee === 'string' && body.assignee.trim() ? body.assignee.trim() : null,
      tags: normalizeTags(body.tags),
    },
  }
}

function validateUpdateTicket(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, status: 400, error: 'Body JSON requerido' }
  }

  const updates = {}

  if ('title' in body) {
    if (typeof body.title !== 'string' || body.title.trim().length < 5) {
      return { ok: false, status: 400, error: 'title debe tener al menos 5 caracteres' }
    }
    updates.title = body.title.trim()
  }

  if ('description' in body) {
    if (typeof body.description !== 'string' || !body.description.trim()) {
      return { ok: false, status: 400, error: 'description no puede estar vacio' }
    }
    updates.description = body.description.trim()
  }

  if ('status' in body) {
    if (typeof body.status !== 'string' || !allowedStatuses.includes(body.status)) {
      return { ok: false, status: 400, error: 'status debe ser open, in_progress, resolved o closed' }
    }
    updates.status = body.status
  }

  if ('priority' in body) {
    if (typeof body.priority !== 'string' || !allowedPriorities.includes(body.priority)) {
      return { ok: false, status: 400, error: 'priority debe ser low, medium, high o critical' }
    }
    updates.priority = body.priority
  }

  if ('assignee' in body) {
    updates.assignee = typeof body.assignee === 'string' && body.assignee.trim() ? body.assignee.trim() : null
  }

  if ('tags' in body) {
    updates.tags = normalizeTags(body.tags)
  }

  if (Object.keys(updates).length === 0) {
    return { ok: false, status: 400, error: 'Enviar al menos un campo para actualizar' }
  }

  return { ok: true, value: updates }
}

function hasValidAuth(req) {
  return req.headers.authorization === `Bearer ${TOKEN}`
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

function normalizeTags(value) {
  if (!Array.isArray(value)) return []

  return value
    .filter((tag) => typeof tag === 'string')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)
}

function cloneTickets(value) {
  return value.map((ticket) => ({ ...ticket, tags: [...ticket.tags] }))
}

async function readJson(req) {
  const chunks = []

  for await (const chunk of req) {
    chunks.push(chunk)
  }

  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw.trim()) return null

  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function send(res, status, body = null) {
  res.statusCode = status
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (body === null) {
    res.end()
    return
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}
