<script lang="ts">
  import { Button, IconButton, Segmented, Surface, toast } from '$lib/ui'

  type Os = 'windows' | 'linux' | 'mac'

  const tabs = [
    { value: 'windows' as Os, label: 'Windows', icon: 'desktop_windows' },
    { value: 'linux' as Os, label: 'Linux', icon: 'terminal' },
    { value: 'mac' as Os, label: 'macOS', icon: 'laptop_mac' },
  ]

  const REPO_URL = 'https://github.com/somniagen/somnia'
  const ext: Record<Os, string> = { windows: 'bat', linux: 'sh', mac: 'sh' }
  const shells: Record<Os, string> = { windows: 'PowerShell', linux: 'Terminal', mac: 'Terminal' }

  function detect(): Os {
    const nav = navigator as Navigator & { userAgentData?: { platform?: string } }
    const p = (nav.userAgentData?.platform || navigator.platform || navigator.userAgent).toLowerCase()
    if (p.includes('win')) return 'windows'
    if (p.includes('mac') || /iphone|ipad/.test(navigator.userAgent.toLowerCase())) return 'mac'
    return 'linux'
  }

  // the prerendered page shows windows, the visitor's own system takes over once it hydrates
  let os = $state<Os>('windows')
  $effect(() => {
    os = detect()
  })

  const steps = $derived([
    { id: 'get', icon: 'download', title: 'Download', note: 'Anywhere with room for your models.', lines: [`git clone ${REPO_URL}`, 'cd somnia'] },
    {
      id: 'install',
      icon: 'install_desktop',
      title: 'Install',
      note: 'Fetches Python, PyTorch and the UI. The first run takes a few minutes.',
      lines: [`./install.${ext[os]}`],
    },
    { id: 'run', icon: 'play_arrow', title: 'Run', note: 'Opens Somnia in your browser.', lines: [`./run.${ext[os]}`] },
  ])

  const needs = $derived(
    os === 'mac'
      ? [
          { icon: 'memory', text: 'Apple Silicon with 16 GB of memory or more', tag: 'Experimental' },
          { icon: 'laptop_mac', text: 'macOS on M1 or newer' },
        ]
      : [
          { icon: 'memory', text: 'NVIDIA GPU with about 12 GB of VRAM' },
          os === 'windows' ? { icon: 'desktop_windows', text: 'Windows 10 or 11' } : { icon: 'terminal', text: 'Any recent Linux' },
        ],
  )
  const tools = [
    { icon: 'commit', text: 'git', link: 'Git', href: 'https://git-scm.com/downloads' },
    { icon: 'code', text: '20.19 or newer, to build the UI once', link: 'Node.js', href: 'https://nodejs.org/en/download' },
    { icon: 'check_circle', text: 'Python is installed for you', soft: true },
  ]

  let copied = $state<string | null>(null)
  let timer: ReturnType<typeof setTimeout> | undefined

  // execCommand covers insecure origins and browsers that deny the async clipboard
  function legacyCopy(text: string) {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
    document.body.append(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    if (!ok) throw new Error('copy failed')
  }

  async function copy(id: string, lines: string[]) {
    const text = lines.join('\n')
    try {
      if (navigator.clipboard) await navigator.clipboard.writeText(text).catch(() => legacyCopy(text))
      else legacyCopy(text)
      copied = id
      clearTimeout(timer)
      timer = setTimeout(() => (copied = null), 1600)
      toast.success(id === 'all' ? 'All commands copied' : 'Copied')
    } catch {
      toast.error('Could not copy', { description: 'Select the commands and copy them by hand.' })
    }
  }
</script>

<section id="start" class="start" aria-labelledby="start-title">
  <h2 id="start-title">Quick start</h2>
  <p class="lead">From clone to first image in a few minutes. The installer sets up the rest.</p>

  <Segmented items={tabs} bind:value={os} label="Operating system" class="os" />

  <div class="grid">
    <Surface class="term" padding="0">
      <div class="bar">
        <span class="icon" aria-hidden="true">terminal</span>
        <span>{shells[os]}</span>
        <Button
          variant="ghost"
          size="sm"
          icon={copied === 'all' ? 'check' : 'content_copy'}
          class={['all', { ok: copied === 'all' }]}
          onclick={() => copy('all', steps.flatMap((s) => s.lines))}
        >
          {copied === 'all' ? 'Copied' : 'Copy all'}
        </Button>
      </div>
      <ol class="steps">
        {#each steps as s (s.id)}
          <li class="step">
            <span class="dot" aria-hidden="true"><span class="icon">{s.icon}</span></span>
            <div class="body">
              <div class="title">{s.title}</div>
              <p class="note">{s.note}</p>
              <div class="cmd">
                <pre><code>{#each s.lines as line (line)}<span class="line">{line}</span>{'\n'}{/each}</code></pre>
                <IconButton
                  icon={copied === s.id ? 'check' : 'content_copy'}
                  label={copied === s.id ? 'Copied' : `Copy the ${s.title.toLowerCase()} command`}
                  size="sm"
                  class={copied === s.id ? 'ok' : ''}
                  onclick={() => copy(s.id, s.lines)}
                />
              </div>
            </div>
          </li>
        {/each}
      </ol>
    </Surface>

    <Surface class="needs">
      <div class="title need-title">You need</div>
      <ul>
        {#each needs as n (n.text)}
          <li>
            <span class="icon" aria-hidden="true">{n.icon}</span>
            <span>{n.text}</span>
            {#if 'tag' in n && n.tag}<span class="tag">{n.tag}</span>{/if}
          </li>
        {/each}
        {#each tools as n (n.text)}
          <li class:soft={n.soft}>
            <span class="icon" aria-hidden="true">{n.icon}</span>
            <span>
              {#if n.href}<a href={n.href} target="_blank" rel="noopener">{n.link}</a>{n.text === 'git' ? '' : ` ${n.text}`}{:else}{n.text}{/if}
            </span>
          </li>
        {/each}
      </ul>
    </Surface>
  </div>

  <div class="after">
    <div class="tip">
      <span class="icon" aria-hidden="true">open_in_browser</span>
      <div>
        <div class="title">Opens at <a class="url" href="http://127.0.0.1:7865" target="_blank" rel="noopener"><code>127.0.0.1:7865</code></a></div>
        <p>On first launch it offers the base models it needs. Nothing downloads without asking.</p>
      </div>
    </div>
    <div class="tip">
      <span class="icon" aria-hidden="true">folder_open</span>
      <div>
        <div class="title">Bring your models</div>
        <p>Drop checkpoints into <code>./models</code>. An existing ComfyUI install is found automatically.</p>
      </div>
    </div>
    <div class="tip">
      <span class="icon" aria-hidden="true">smartphone</span>
      <div>
        <div class="title">Use it from your phone</div>
        <p>Turn on network access in Settings, then open the same address from any device at home.</p>
      </div>
    </div>
  </div>
</section>

<style>
  .start {
    max-width: 1120px;
    margin: 0 auto;
    padding: var(--sp-6) var(--sp-5);
    scroll-margin-top: var(--sp-5);
  }
  h2 {
    margin: 0 0 var(--sp-2);
    font-size: var(--fs-xl);
    font-weight: 600;
  }
  .lead {
    margin: 0 0 var(--sp-4);
    color: var(--text-muted);
  }
  .start :global(.os) {
    margin-bottom: var(--sp-3);
  }
  .grid {
    display: grid;
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    gap: var(--sp-4);
    align-items: start;
  }
  .start :global(.term) {
    overflow: hidden;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    padding: var(--sp-1) var(--sp-1) var(--sp-1) var(--sp-3);
    border-bottom: 1px solid var(--hairline);
    background: var(--grad-2);
    color: var(--text-muted);
    font-size: var(--fs-sm);
  }
  .bar .icon {
    font-size: 18px;
  }
  .bar :global(.all) {
    margin-left: auto;
  }
  li a {
    color: var(--text);
    text-decoration: underline;
    text-decoration-color: var(--text-faint);
    text-underline-offset: 3px;
    transition: text-decoration-color var(--dur-fast) var(--ease);
  }
  li a:hover {
    text-decoration-color: var(--text);
  }
  .url {
    text-decoration: none;
  }
  .url code {
    transition: background var(--dur-fast) var(--ease);
  }
  .url:hover code {
    background: var(--surface-4);
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .start :global(.ok),
  .start :global(.ok:hover) {
    color: var(--success);
  }
  .steps {
    list-style: none;
    margin: 0;
    padding: var(--sp-4);
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
  }
  .step {
    position: relative;
    display: flex;
    gap: var(--sp-3);
  }
  /* the thread from one step to the next */
  .step:not(:last-child)::after {
    content: '';
    position: absolute;
    left: 15px;
    top: 38px;
    bottom: calc(var(--sp-4) * -1 + 6px);
    width: 1px;
    background: var(--hairline);
  }
  .dot {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: var(--r-md);
    background: var(--grad-3);
    box-shadow: var(--sheen);
    color: var(--text);
  }
  .dot .icon {
    font-size: 18px;
  }
  .body {
    flex: 1;
    min-width: 0;
  }
  .title {
    font-weight: 600;
  }
  .note {
    margin: 2px 0 var(--sp-2);
    color: var(--text-muted);
    font-size: var(--fs-sm);
  }
  .cmd {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    padding-right: var(--sp-1);
    border-radius: var(--r-md);
    background: var(--surface-1);
    border: 1px solid var(--hairline);
  }
  pre {
    flex: 1;
    min-width: 0;
    margin: 0;
    padding: var(--sp-2) var(--sp-3);
    overflow-x: auto;
    font-family: var(--font-mono);
    font-size: var(--fs-sm);
    line-height: 1.8;
  }
  .line::before {
    content: '>';
    margin-right: var(--sp-3);
    color: var(--text-faint);
    user-select: none;
  }
  .need-title {
    margin-bottom: var(--sp-3);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    font-size: var(--fs-sm);
  }
  li {
    display: flex;
    align-items: flex-start;
    gap: var(--sp-2);
  }
  li .icon {
    flex: none;
    font-size: 18px;
    color: var(--text-muted);
  }
  li.soft {
    color: var(--text-muted);
  }
  li.soft .icon {
    color: var(--success);
  }
  .tag {
    flex: none;
    margin-left: auto;
    padding: 0 6px;
    border-radius: var(--r-sm);
    background: var(--warning-soft);
    color: var(--warning);
    font-size: var(--fs-xs);
    line-height: 20px;
  }
  .after {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--sp-4);
    margin-top: var(--sp-5);
  }
  .tip {
    display: flex;
    gap: var(--sp-3);
  }
  .tip > .icon {
    flex: none;
    font-size: 20px;
    color: var(--text-muted);
  }
  .tip p {
    margin: 2px 0 0;
    color: var(--text-muted);
    font-size: var(--fs-sm);
  }
  code {
    padding: 1px 5px;
    border-radius: var(--r-sm);
    background: var(--surface-3);
    font-family: var(--font-mono);
    font-size: 0.95em;
    color: var(--text);
  }
  pre code {
    padding: 0;
    background: none;
    font-size: inherit;
  }
  @media (max-width: 900px) {
    .grid,
    .after {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  @media (max-width: 720px) {
    .start {
      padding: var(--sp-5) var(--sp-4);
    }
    .start :global(.os) {
      display: flex;
    }
    .start :global(.os button) {
      flex: 1;
    }
    .steps {
      padding: var(--sp-3);
    }
  }
</style>
