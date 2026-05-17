import { useState, useEffect, useRef } from 'react'
import './App.css'

// --- Dummy data ---
const initialMenu = [
  { id: 1, date: '5/17 (土)', name: 'カレーライス', ingredients: ['牛肉 300g', '玉ねぎ 2個', 'にんじん 1本', 'じゃがいも 3個', 'カレールー 1箱'] },
  { id: 2, date: '5/18 (日)', name: '焼き魚定食', ingredients: ['鮭 2切れ', '大根 1/4本', 'ご飯 2合'] },
  { id: 3, date: '5/19 (月)', name: 'パスタ', ingredients: ['パスタ 200g', 'トマト缶 1個', 'にんにく 2片'] },
]

const initialNotifications = [
  { id: 1, from: 'お父さん', text: '今日は夕飯いりません' },
  { id: 2, from: '長女', text: 'ハンバーグ食べたい！' },
]

const initialStock = [
  { id: 1, name: '玉ねぎ', qty: 3 },
  { id: 2, name: 'にんじん', qty: 2 },
  { id: 3, name: '卵', qty: 8 },
  { id: 4, name: '牛乳', qty: 1 },
]

const initialFamily = [
  { id: 1, name: 'お父さん' },
  { id: 2, name: 'お母さん' },
  { id: 3, name: '長女' },
  { id: 4, name: '長男' },
]

const recipeSteps = [
  { id: 1, title: '材料を切る', detail: '玉ねぎ・にんじん・じゃがいもを一口大にカット', seconds: 10 },
  { id: 2, title: '炒める', detail: '鍋に油を熱し、牛肉と野菜を炒める', seconds: 15 },
  { id: 3, title: '煮込む', detail: '水を加えて20分煮込む', seconds: 20 },
  { id: 4, title: 'ルーを入れる', detail: '火を止めてルーを溶かし、再度加熱', seconds: 10 },
]

// --- Screens ---

function Home({ menu, notifications, go }) {
  return (
    <div>
      <h2>🏠 ホーム</h2>
      <section className="card">
        <h3>今週の献立</h3>
        <ul className="list">
          {menu.map(m => (
            <li key={m.id} className="row">
              <span><strong>{m.date}</strong> {m.name}</span>
              <button onClick={() => go('cook', m)}>調理開始</button>
            </li>
          ))}
        </ul>
        <button className="primary" onClick={() => go('menu-register')}>+ 献立を登録</button>
      </section>

      <section className="card">
        <h3>家族からのお知らせ</h3>
        <ul className="list">
          {notifications.map(n => (
            <li key={n.id} className="row">
              <span>👤 {n.from}: {n.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function MenuRegister({ addMenu, go }) {
  const [date, setDate] = useState('')
  const [name, setName] = useState('')
  const [ingText, setIngText] = useState('')

  const submit = () => {
    if (!date || !name) return alert('日付と料理名を入力してください')
    const ingredients = ingText.split(',').map(s => s.trim()).filter(Boolean)
    addMenu({ date, name, ingredients })
    alert('献立を登録しました。買い物リストに食材を追加しました。')
    go('home')
  }

  return (
    <div>
      <h2>📝 献立登録</h2>
      <section className="card">
        <label>日付<input value={date} onChange={e => setDate(e.target.value)} placeholder="5/20 (火)" /></label>
        <label>料理名<input value={name} onChange={e => setName(e.target.value)} placeholder="ハンバーグ" /></label>
        <label>食材（カンマ区切り）<input value={ingText} onChange={e => setIngText(e.target.value)} placeholder="合いびき肉 300g, 玉ねぎ 1個" /></label>
        <button className="primary" onClick={submit}>登録する</button>
      </section>
      <p className="note">※ 登録すると食材は自動で買い物リストへ追加されます。</p>
    </div>
  )
}

function Shopping({ shopping, toggleBought }) {
  return (
    <div>
      <h2>🛒 買い物リスト</h2>
      <section className="card">
        <h3>必要な食材</h3>
        {shopping.length === 0 ? <p>リストは空です</p> : (
          <ul className="list">
            {shopping.map(s => (
              <li key={s.id} className="row">
                <label className={s.bought ? 'bought' : ''}>
                  <input type="checkbox" checked={s.bought} onChange={() => toggleBought(s.id)} />
                  {s.name}
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h3>近隣スーパーのチラシ</h3>
        <div className="flyers">
          <div className="flyer">🥬 マルエツ<br /><small>玉ねぎ 1袋 ¥198</small></div>
          <div className="flyer">🥩 西友<br /><small>牛肉 100g ¥298</small></div>
          <div className="flyer">🐟 ライフ<br /><small>鮭 2切 ¥498</small></div>
        </div>
      </section>
    </div>
  )
}

function Cook({ target, finishCooking, go }) {
  const [stepIdx, setStepIdx] = useState(0)
  const [remaining, setRemaining] = useState(recipeSteps[0].seconds)
  const [running, setRunning] = useState(false)
  const [preNotice, setPreNotice] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    if (!running) return
    timer.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(timer.current)
          setRunning(false)
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(timer.current)
  }, [running])

  useEffect(() => {
    setPreNotice(running && remaining > 0 && remaining <= 3 && stepIdx < recipeSteps.length - 1)
  }, [remaining, running, stepIdx])

  const next = () => {
    if (stepIdx < recipeSteps.length - 1) {
      const ni = stepIdx + 1
      setStepIdx(ni)
      setRemaining(recipeSteps[ni].seconds)
      setRunning(false)
      setPreNotice(false)
    }
  }

  const complete = () => {
    finishCooking()
    alert('お疲れさまでした！使用した食材を在庫から減算しました。')
    go('home')
  }

  const step = recipeSteps[stepIdx]

  return (
    <div>
      <h2>🍳 料理フロー</h2>
      <p className="note">{target ? `「${target.name}」を作ります` : 'カレーライスを作ります'}</p>

      <section className="card">
        <div className="step-head">
          <span className="badge">STEP {stepIdx + 1} / {recipeSteps.length}</span>
          <h3>{step.title}</h3>
        </div>
        <p>{step.detail}</p>

        <div className="video-area">▶ 動画エリア（ダミー）</div>

        <div className="timer">
          <div className="time">{remaining}s</div>
          <div className="timer-actions">
            <button onClick={() => setRunning(r => !r)}>{running ? '一時停止' : '開始'}</button>
            <button onClick={next} disabled={stepIdx === recipeSteps.length - 1}>次の工程へ</button>
          </div>
        </div>

        {preNotice && (
          <div className="notice">⏰ まもなく次の工程: 「{recipeSteps[stepIdx + 1].title}」</div>
        )}
      </section>

      <button className="primary" onClick={complete}>調理完了（在庫を減らす）</button>
    </div>
  )
}

function Stock({ stock, changeQty, addStock }) {
  const [name, setName] = useState('')
  const [qty, setQty] = useState(1)

  return (
    <div>
      <h2>📦 在庫管理</h2>
      <section className="card">
        <ul className="list">
          {stock.map(s => (
            <li key={s.id} className="row">
              <span>{s.name}</span>
              <span className="qty-controls">
                <button onClick={() => changeQty(s.id, -1)}>-</button>
                <span className="qty">{s.qty}</span>
                <button onClick={() => changeQty(s.id, +1)}>+</button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h3>食材を追加</h3>
        <label>名前<input value={name} onChange={e => setName(e.target.value)} placeholder="食材名" /></label>
        <label>数量<input type="number" value={qty} onChange={e => setQty(Number(e.target.value))} /></label>
        <button className="primary" onClick={() => { if (name) { addStock(name, qty); setName(''); setQty(1) } }}>追加</button>
      </section>
    </div>
  )
}

function Family({ family, addMember, sendRequest }) {
  const [name, setName] = useState('')
  const [selected, setSelected] = useState(family[0]?.id || null)
  const [attend, setAttend] = useState('出席')
  const [request, setRequest] = useState('')

  return (
    <div>
      <h2>👨‍👩‍👧‍👦 家族設定</h2>
      <section className="card">
        <h3>メンバー一覧</h3>
        <ul className="list">
          {family.map(m => <li key={m.id} className="row"><span>👤 {m.name}</span></li>)}
        </ul>
        <label>追加<input value={name} onChange={e => setName(e.target.value)} placeholder="名前" /></label>
        <button className="primary" onClick={() => { if (name) { addMember(name); setName('') } }}>+ 追加</button>
      </section>

      <section className="card">
        <h3>今日の出欠・リクエスト送信</h3>
        <label>送信者
          <select value={selected || ''} onChange={e => setSelected(Number(e.target.value))}>
            {family.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <label>出欠
          <select value={attend} onChange={e => setAttend(e.target.value)}>
            <option>出席</option>
            <option>欠席</option>
          </select>
        </label>
        <label>食べたいもの<input value={request} onChange={e => setRequest(e.target.value)} placeholder="ハンバーグ" /></label>
        <button className="primary" onClick={() => {
          const m = family.find(f => f.id === selected)
          if (!m) return
          sendRequest(m.name, `${attend}${request ? ' / ' + request : ''}`)
          setRequest('')
          alert('送信しました')
        }}>送信</button>
      </section>
    </div>
  )
}

// --- Root ---

export default function App() {
  const [screen, setScreen] = useState('home')
  const [cookTarget, setCookTarget] = useState(null)

  const [menu, setMenu] = useState(initialMenu)
  const [notifications, setNotifications] = useState(initialNotifications)
  const [stock, setStock] = useState(initialStock)
  const [family, setFamily] = useState(initialFamily)
  const [shopping, setShopping] = useState(() =>
    initialMenu.flatMap(m => m.ingredients).map((name, i) => ({ id: i + 1, name, bought: false }))
  )

  const go = (s, target) => {
    if (target) setCookTarget(target)
    setScreen(s)
  }

  const addMenu = ({ date, name, ingredients }) => {
    const id = Date.now()
    setMenu(prev => [...prev, { id, date, name, ingredients }])
    setShopping(prev => [
      ...prev,
      ...ingredients.map((n, i) => ({ id: id + i, name: n, bought: false })),
    ])
  }

  const toggleBought = id =>
    setShopping(prev => prev.map(s => s.id === id ? { ...s, bought: !s.bought } : s))

  const changeQty = (id, delta) =>
    setStock(prev => prev.map(s => s.id === id ? { ...s, qty: Math.max(0, s.qty + delta) } : s))

  const addStock = (name, qty) =>
    setStock(prev => [...prev, { id: Date.now(), name, qty }])

  const addMember = name =>
    setFamily(prev => [...prev, { id: Date.now(), name }])

  const sendRequest = (from, text) =>
    setNotifications(prev => [...prev, { id: Date.now(), from, text }])

  const finishCooking = () => {
    // dummy: subtract 1 from first few stock items
    setStock(prev => prev.map((s, i) => i < 2 ? { ...s, qty: Math.max(0, s.qty - 1) } : s))
  }

  const screens = {
    home: <Home menu={menu} notifications={notifications} go={go} />,
    'menu-register': <MenuRegister addMenu={addMenu} go={go} />,
    shopping: <Shopping shopping={shopping} toggleBought={toggleBought} />,
    cook: <Cook target={cookTarget} finishCooking={finishCooking} go={go} />,
    stock: <Stock stock={stock} changeQty={changeQty} addStock={addStock} />,
    family: <Family family={family} addMember={addMember} sendRequest={sendRequest} />,
  }

  const tabs = [
    ['home', 'ホーム'],
    ['menu-register', '献立登録'],
    ['shopping', '買い物'],
    ['cook', '料理'],
    ['stock', '在庫'],
    ['family', '家族'],
  ]

  return (
    <div className="app">
      <header className="app-header">🍽 まいにちごはん</header>
      <main className="app-main">{screens[screen]}</main>
      <nav className="tabbar">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            className={screen === key ? 'tab active' : 'tab'}
            onClick={() => setScreen(key)}
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
}
