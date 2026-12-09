import { useState } from 'react'

const App = () => {
  const anecdotes = [
    'If it hurts, do it more often.',
    'Adding manpower to a late software project makes it later!',
    'The first 90 percent of the code accounts for the first 90 percent of the development time...The remaining 10 percent of the code accounts for the other 90 percent of the development time.',
    'Any fool can write code that a computer can understand. Good programmers write code that humans can understand.',
    'Premature optimization is the root of all evil.',
    'Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.',
    'Programming without an extremely heavy use of console.log is same as if a doctor would refuse to use x-rays or blood tests when diagnosing patients.',
    'The only way to go fast, is to go well.'
  ]

  const [selected, setSelected] = useState(0)
  const [votes, setVotes] = useState(
    Array(anecdotes.length).fill(0)
  )

  const vote = () => {
    const updatedVotes = [...votes]
    updatedVotes[selected] += 1
    setVotes(updatedVotes)
  }

  const nextAnecdote = () => {
    let next = Math.floor(Math.random() * anecdotes.length)

    if (next === selected) {
      next = (next + 1) % anecdotes.length
    }

    setSelected(next)
  }

  const maxVotes = Math.max(...votes)
  const mostVotedIndex = votes.indexOf(maxVotes)

  return (
    <div>
      <h1>Anecdotes</h1>

      <h2>Anecdote of the day</h2>

      <p>{anecdotes[selected]}</p>

      <p>Has {votes[selected]} votes</p>

      <button onClick={vote}>
        Vote
      </button>

      <button onClick={nextAnecdote}>
        Next anecdote
      </button>

      <h2>Anecdote with most votes</h2>

      {maxVotes === 0
        ? <p>No votes yet</p>
        : (
          <>
            <p>{anecdotes[mostVotedIndex]}</p>
            <p>Has {maxVotes} votes</p>
          </>
        )
      }
    </div>
  )
}

export default App
