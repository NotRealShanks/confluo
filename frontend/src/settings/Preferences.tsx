import { Check, Moon, Sun } from "lucide-react";
import { useSettings } from "./useSettings";
import { FONT_FAMILY_PRESETS, type ReducedMotionPreference } from "./types";
import { THEME_PRESETS } from "./monacoThemes";

export function Appearance() {
  const { settings, updateSetting } = useSettings();
  return <div className="account-body">
    <h2 id="settings-title">Appearance</h2>
    <p>Changes apply immediately in this browser.</p>
    <h3>Site theme</h3>
    <div className="theme-options" role="group" aria-label="Site theme">
      {(["light", "dark"] as const).map(mode => {
        const selected = settings.siteTheme === mode;
        const Icon = mode === "light" ? Sun : Moon;
        return <button className="theme-option" key={mode} aria-pressed={selected}
          onClick={() => updateSetting("siteTheme", mode)}>
          <span aria-hidden="true" className={"mini-site " + mode}>
            <i /><i /><i /><i />
          </span>
          <span><Icon size={16} />{mode === "light" ? "Light" : "Dark"}{selected && <Check size={16} />}</span>
        </button>;
      })}
    </div>
    <div className="preference-row">
      <label htmlFor="motion">Editor motion</label>
      <select id="motion" value={settings.reducedMotion}
        onChange={e => updateSetting("reducedMotion", e.target.value as ReducedMotionPreference)}>
        <option value="system">Follow system</option>
        <option value="reduce">Reduce motion</option>
        <option value="no-preference">Full motion</option>
      </select>
    </div>
    <p>The editor has its own color palette. Choose one under Editor.</p>
  </div>;
}

export function EditorPreferences() {
  const { settings, updateSetting, updateSettings, monacoTheme } = useSettings();
  const theme = THEME_PRESETS.find(t => t.id === monacoTheme) ?? THEME_PRESETS.find(t => t.id === "vs-light")!;
  const lines = ["function greet(name) {", "\treturn 'Hello, ' + name;", "}", "", "greet('Confluo');"];
  return <div className="account-body">
    <h2 id="settings-title">Editor</h2>
    <p>Preview your preferences. Changes apply to projects in this browser.</p>
    <div className="code-sample" aria-label="Code preview" style={{
      background: theme.bg, color: theme.type === "dark" ? "#eeeafc" : "#231d37",
      fontSize: settings.fontSize, fontFamily: settings.fontFamily, tabSize: settings.tabSize,
    }}>
      {lines.map((line, i) => <div key={i}>
        {settings.lineNumbers === "on" && <span aria-hidden="true">{i + 1}</span>}
        <code style={{ whiteSpace: settings.wordWrap === "on" ? "pre-wrap" : "pre" }}>
          {line.split(/(function|return|greet)/).map((part, index) =>
            index % 2 ? <b key={index} style={{ color: theme.id === "vs-dark" ? "#69bfff" : theme.id === "vs-light" ? "#005ead" : theme.accent }}>{part}</b> : part)}
        </code>
      </div>)}
    </div>
    <div className="preference-row">
      <label htmlFor="palette">Editor theme</label>
      <select id="palette" value={theme.id} onChange={e => {
        const selected = THEME_PRESETS.find(t => t.id === e.target.value);
        if (selected) updateSettings({ editorTheme: selected.id, theme: selected.type });
      }}>
        {THEME_PRESETS.map(t => <option value={t.id} key={t.id}>{t.name}</option>)}
      </select>
    </div>
    <div className="preference-row">
      <label htmlFor="editor-font">Font family</label>
      <select id="editor-font" value={settings.fontFamily} onChange={e => updateSetting("fontFamily", e.target.value)}>
        {!FONT_FAMILY_PRESETS.some(p => p.value === settings.fontFamily) && <option value={settings.fontFamily}>Custom</option>}
        {FONT_FAMILY_PRESETS.map(p => <option value={p.value} key={p.value}>{p.label}</option>)}
      </select>
    </div>
    <div className="preference-row">
      <label htmlFor="font-size">Font size</label>
      <div className="size-slider">
        <input id="font-size" type="range" min={12} max={24} value={settings.fontSize}
          onChange={e => updateSetting("fontSize", e.target.valueAsNumber)} />
        <output htmlFor="font-size">{settings.fontSize}px</output>
      </div>
    </div>
    <div className="preference-row">
      <span>Tab size</span>
      <div className="tab-size" role="group" aria-label="Tab size">
        {([2, 4, 8] as const).map(size => <button key={size} aria-pressed={settings.tabSize === size}
          onClick={() => updateSetting("tabSize", size)}>{size}</button>)}
      </div>
    </div>
    {([["lineNumbers", "Line numbers"], ["wordWrap", "Word wrap"]] as const).map(([key, label]) =>
      <div key={key} className="preference-row">
        <span>{label}</span>
        <button className="account-switch" role="switch" aria-label={label} aria-checked={settings[key] === "on"}
          onClick={() => updateSetting(key, settings[key] === "on" ? "off" : "on")} />
      </div>)}
    <p>Open Settings inside a project for more editor options.</p>
  </div>;
}
