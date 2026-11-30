import { gql } from 'apollo-angular'

const GET_HABIT = gql`
query getHabit($id: Int!) {
  getHabit(id: $id)  {
    id
    name
    shortName
    createdAt
    sortOrder
  }
}`

const GET_HABITS = gql`
query {
  getHabits {
    id
    name
    shortName
    createdAt
    sortOrder
  }
}
`
const SAVE_HABIT = gql`
mutation SaveHabit($habit: HabitInput!) {
    saveHabit(habitInput: $habit)
}
`

const DELETE_HABIT = gql`
mutation deleteHabit($id:Int!){
  deleteHabit(id:$id)
}`

const REORDER_HABITS = gql`
mutation reorderHabits($ids: [Int!]!){
  reorderHabits(ids:$ids)
}`

const GET_EXECUTIONS = gql`
query {
  getExecutions{
    id,
    date,
    status,
    habit{
      id,
      name,
      shortName
    }
  }
}
`

const COMPLETE_EXECUTION = gql`
mutation completeExecution($id:Int!, $date: String!){
  completeExecution(id:$id, date:$date)
}`

const SKIP_EXECUTION = gql`
mutation skipExecution($id:Int!, $date: String!){
  skipExecution(id:$id, date:$date)
}`

const RESET_EXECUTION = gql`
mutation resetExecution($id:Int!, $date: String!){
  resetExecution(id:$id, date:$date)
}`
const FAIL_EXECUTION = gql`
mutation failExecution($id:Int!, $date: String!){
  failExecution(id:$id, date:$date)
}`

const GET_DAY_STATUSES = gql`
query {
  getDayStatuses {
    id,
    date,
    status,
    reason
  }
}
`

const SKIP_DAY = gql`
mutation skipDay($date: String!, $reason: String!){
  skipDay(date:$date, reason:$reason)
}`

const FAIL_DAY = gql`
mutation failDay($date: String!, $reason: String){
  failDay(date:$date, reason:$reason)
}`

const RESET_DAY = gql`
mutation resetDay($date: String!){
  resetDay(date:$date)
}`

const ADD_TODO = gql`
  mutation addTodo($name: String!, $description: String!) {
  addTodo(name: $name, description: $description) {
    id
    name
    description
  }
}
`

const DELETE_TODO = gql`
  mutation deleteTodo($id: Int!) {
  deleteTodo(id: $id) {
    id
  }
}
`

export {
  GET_HABITS, GET_HABIT, SAVE_HABIT, DELETE_HABIT, REORDER_HABITS,
  GET_EXECUTIONS, COMPLETE_EXECUTION, SKIP_EXECUTION, RESET_EXECUTION, FAIL_EXECUTION,
  GET_DAY_STATUSES, SKIP_DAY, FAIL_DAY, RESET_DAY,
  ADD_TODO, DELETE_TODO
}