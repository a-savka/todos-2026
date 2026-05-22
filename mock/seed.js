const path = require('path')
const fs = require('fs')
const { faker } = require('@faker-js/faker')

const DB_PATH = path.join(__dirname, 'db.json')

const TAG_COLORS = ['#1976D2', '#21BA45', '#C10015', '#F2C037', '#9C27B0', '#26A69A']

function generateUsers(count) {
  const users = []
  for (let i = 0; i < count; i++) {
    users.push({
      id: i + 1,
      username: i === 0 ? 'admin' : faker.internet.username(),
      email: faker.internet.email(),
      password: 'password123',
      createdAt: faker.date.past().toISOString()
    })
  }
  return users
}

function generateTags(count) {
  const tags = []
  for (let i = 0; i < count; i++) {
    tags.push({
      id: i + 1,
      name: faker.hacker.adjective() + '-' + faker.hacker.noun(),
      color: TAG_COLORS[i % TAG_COLORS.length]
    })
  }
  return tags
}

function generateTodos(count, users, tags) {
  const todos = []
  for (let i = 0; i < count; i++) {
    const tagCount = faker.number.int({ min: 0, max: 3 })
    const todoTags = faker.helpers.arrayElements(tags.map(t => t.id), tagCount)
    todos.push({
      id: i + 1,
      userId: faker.helpers.arrayElement(users).id,
      title: faker.lorem.sentence({ min: 3, max: 8 }).slice(0, -1),
      description: faker.lorem.paragraph(),
      done: faker.datatype.boolean(0.3),
      date: faker.date.recent({ days: 30 }).toISOString(),
      tags: todoTags
    })
  }
  return todos
}

const userCount = parseInt(process.argv[2], 10) || 5
const tagCount = parseInt(process.argv[3], 10) || 6
const todoCount = parseInt(process.argv[4], 10) || 20

const users = generateUsers(userCount)
const tags = generateTags(tagCount)
const todos = generateTodos(todoCount, users, tags)

const db = { users, todos, tags }

fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8')

console.log(`✅ Seed data generated:`)
console.log(`   - ${users.length} users`)
console.log(`   - ${tags.length} tags`)
console.log(`   - ${todos.length} todos`)
console.log(`   File: ${DB_PATH}`)
