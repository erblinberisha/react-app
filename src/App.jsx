import { useState, useRef, useEffect } from 'react'
import Anthropic from '@anthropic-ai/sdk'
import './App.css'

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Start a conversation to generate React components\n\nI can help you create buttons, forms, cards, and more' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('preview')
  const [generatedCode, setGeneratedCode] = useState('')
  const [savedComponents, setSavedComponents] = useState([])
  const [currentComponentName, setCurrentComponentName] = useState('')
  const messagesEndRef = useRef(null)
  const clientRef = useRef(null)

  useEffect(() => {
    if (!clientRef.current) {
      clientRef.current = new Anthropic({
        apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
        dangerouslyAllowBrowser: true,
      })
    }
    loadSavedComponents()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadSavedComponents = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/components/list')
      const data = await response.json()
      if (data.components) {
        setSavedComponents(data.components)
      }
    } catch (error) {
      console.log('Could not load saved components')
    }
  }

  const saveComponent = async (componentName) => {
    if (!generatedCode || !componentName.trim()) return
    try {
      const response = await fetch('http://localhost:3001/api/components/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: componentName, code: generatedCode })
      })
      if (response.ok) {
        setMessages(prev => [...prev, { role: 'assistant', content: `✅ Component "${componentName}" saved!` }])
        setCurrentComponentName('')
        await loadSavedComponents()
      }
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error saving component: ${error.message}` }])
    }
  }

  const generateComponent = async (prompt) => {
    setLoading(true)
    try {
      const response = await clientRef.current.messages.create({
        model: 'claude-opus-4-7',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `Create a React component based on this request: "${prompt}".
Return ONLY JavaScript code with NO markdown formatting, NO imports, NO hooks.
Use React.createElement() syntax, NOT JSX.
Return it in this format:
window.Component = () => React.createElement('div', {...styles}, React.createElement('button', {...styles}, 'Click Me'));
Make sure to use React.createElement() for ALL elements. Center it and style with inline styles.`
          }
        ]
      })

      const code = response.content[0].text
      setGeneratedCode(code)
      setCurrentComponentName(prompt)

      setMessages(prev => [...prev,
        { role: 'user', content: prompt },
        { role: 'assistant', content: `I've generated a ${prompt} component for you. Check the preview!` }
      ])
    } catch (error) {
      setMessages(prev => [...prev,
        { role: 'user', content: prompt },
        { role: 'assistant', content: `Error: ${error.message}` }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return
    generateComponent(input)
    setInput('')
  }

  const loadComponent = async (componentName) => {
    try {
      const fileName = componentName.replace(/\s+/g, '-').toLowerCase()
      const response = await fetch(`http://localhost:3001/api/components/${fileName}`)
      const data = await response.json()

      setGeneratedCode(data.code)
      setCurrentComponentName(componentName)
      setMessages(prev => [...prev, { role: 'assistant', content: `Loaded component: ${componentName}` }])
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error loading component: ${error.message}` }])
    }
  }

  return (
    <div className="app-container">
      <div className="sidebar">
        <h1>React Component Generator</h1>

        {savedComponents.length > 0 && (
          <div className="saved-components">
            <h3>Saved Components</h3>
            <div className="components-list">
              {savedComponents.map((comp, idx) => (
                <button
                  key={idx}
                  className={`component-item ${currentComponentName === comp.name ? 'active' : ''}`}
                  onClick={() => loadComponent(comp.name)}
                >
                  {comp.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="chat-container">
          <div className="messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.role}`}>
                {msg.content}
              </div>
            ))}
            {loading && <div className="message assistant loading">Generating...</div>}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {generatedCode && (
          <div className="save-form">
            <input
              type="text"
              value={currentComponentName}
              onChange={(e) => setCurrentComponentName(e.target.value)}
              placeholder="Component name..."
            />
            <button onClick={() => saveComponent(currentComponentName)} className="save-btn">
              Save
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="input-form">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe a component to generate..."
            disabled={loading}
          />
          <button type="submit" disabled={loading}>Send</button>
        </form>
      </div>

      <div className="main-content">
        <div className="tabs">
          <button
            className={`tab ${activeTab === 'preview' ? 'active' : ''}`}
            onClick={() => setActiveTab('preview')}
          >
            Preview
          </button>
          <button
            className={`tab ${activeTab === 'code' ? 'active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            Code
          </button>
        </div>

        <div className="content">
          {activeTab === 'preview' && (
            <div className="preview-container">
              {generatedCode ? (
                <div className="component-preview">
                  <iframe
                    srcDoc={`
                      <!DOCTYPE html>
                      <html>
                      <head>
                        <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
                        <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
                        <style>
                          body {
                            margin: 0;
                            padding: 20px;
                            background: #ffffff;
                            font-family: system-ui, -apple-system, sans-serif;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            min-height: 100vh;
                          }
                          #root {
                            width: 100%;
                          }
                        </style>
                      </head>
                      <body>
                        <div id="root"></div>
                        <script>
                          const { createRoot } = ReactDOM;

                          try {
                            window.React = React;
                            ${generatedCode}

                            if (!window.Component) {
                              throw new Error('Component not found');
                            }

                            const root = createRoot(document.getElementById('root'));
                            root.render(React.createElement(window.Component));
                          } catch(e) {
                            console.error(e);
                            document.body.innerHTML = '<div style="color: #ef4444; padding: 20px; font-family: monospace; background: #fee2e2; border-radius: 8px;">Error: ' + e.message + '</div>';
                          }
                        </script>
                      </body>
                      </html>
                    `}
                    style={{ width: '100%', height: '100%', border: 'none' }}
                  />
                </div>
              ) : (
                <div className="welcome">
                  <div className="icon">⚡</div>
                  <h2>Welcome to UI Generator</h2>
                  <p>Start building React components with AI assistance</p>
                  <p className="hint">Ask the AI to create your first component to see it live here</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'code' && (
            <div className="code-container">
              {generatedCode ? (
                <pre><code>{generatedCode}</code></pre>
              ) : (
                <div className="welcome">
                  <p>Generated code will appear here</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
