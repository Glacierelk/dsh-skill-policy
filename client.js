window.__ModuleLoader__.load({
  id: '@local/dsh-skill-policy',
  factory(require) {
    const { createElement: h, useCallback, useEffect, useId, useMemo, useRef, useState } = require('react');
    const NS = '@local/dsh-skill-policy';
    const API = '/api/local-dsh-skill-policy';
    const matchKeys = ['provider', 'model', 'preset', 'workspace'];
    // The bare Client artifact cannot import package locale JSON. Keep these
    // inlined UI dictionaries in sync with the exported locale resources.
    const dictionaries = {
      "en": {
        "title": "Skill policy",
        "intro": "Set how skills can be invoked in specific contexts. Rules run from top to bottom; for each skill, the last enabled matching rule wins. Skills with no matching rule keep their default behavior.",
        "rules": "Rules",
        "ruleCount": "Rules: {count}",
        "noRules": "No rules yet. All skills keep their default behavior.",
        "addRule": "Add rule",
        "editRule": "Edit rule",
        "edit": "Edit",
        "editNamed": "Edit {name}",
        "delete": "Delete",
        "deleteNamed": "Delete {name}",
        "deletePrompt": "Delete “{name}”? The next matching rule will apply, or the skill will return to its default behavior.",
        "confirmDelete": "Delete rule",
        "cancel": "Cancel",
        "ruleName": "Rule name",
        "defaultRuleName": "Rule {number}",
        "enabled": "Enabled",
        "disabled": "Disabled",
        "action": "Action",
        "manual": "Manual only",
        "native": "Restore default behavior",
        "manualHint": "Prevent the model from invoking the selected skills. Manual availability stays as configured by each skill.",
        "nativeHint": "Restore the selected skills’ original behavior. Use a later rule to make an exception to a broader rule.",
        "conditions": "Match conditions",
        "conditionsHint": "All filled conditions must match. Blank fields are unrestricted.",
        "provider": "Provider",
        "model": "Model",
        "preset": "Agent preset",
        "workspace": "Workspace",
        "workspaceMatchHint": "Enter an absolute path. This matches the exact directory, not its subdirectories.",
        "any": "Any (leave blank)",
        "allContexts": "All contexts",
        "confirmGlobal": "Apply to all contexts in this DSH profile",
        "unknownModel": "This model is not listed for the selected provider. Check the exact ID; custom routes can still be saved.",
        "inventoryHint": "Availability badges summarize the discovered presets. A particular preset may expose fewer skills.",
        "skills": "Skills",
        "discoveryWorkspace": "Include project skills (optional)",
        "discoveryHint": "Only changes the list of skills you can choose from, not where the rule applies.",
        "loadedScope": "Showing skills for: {workspace}",
        "defaultScope": "Global skills only",
        "search": "Search skills",
        "searchPlaceholder": "Filter by name or description",
        "selectVisible": "Select all visible",
        "clearSelection": "Clear selection",
        "selectionCount": "Selected: {selected} · Visible: {visible} · Total: {total}",
        "skillCount": "Skills: {count}",
        "noneVisible": "No skills match this search.",
        "noSkills": "No skills found in this scope. Try another workspace.",
        "outsideScope": "Not found in the current scope; still included in this rule.",
        "userOn": "Manual invocation available",
        "userOff": "Manual invocation unavailable",
        "modelOn": "Model invocation available",
        "modelOff": "Model invocation unavailable",
        "needSkills": "Select at least one skill to apply the rule.",
        "applyRule": "Apply rule",
        "saved": "Rule applied.",
        "deleted": "Rule deleted.",
        "loading": "Loading skill policy…",
        "discovering": "Loading skills…",
        "saving": "Saving changes…",
        "retry": "Try again",
        "reload": "Reload latest rules",
        "discardAndReload": "Discard draft and reload latest rules",
        "conflict": "Rules changed elsewhere. Reload the latest rules before saving again.",
        "conflictDraft": "Your draft is still here. Reloading the latest rules will discard it.",
        "httpError": "Skill policy request failed (HTTP {status}).",
        "hostError": "The host rejected the skill policy request.",
        "networkError": "Could not reach the skill policy service. Check the connection and try again.",
        "badResponse": "The skill policy service returned an unexpected response.",
        "anyWorkspace": "Any workspace",
        "missingWorkspace": "Workspace no longer available",
        "customWorkspace": "Match an absolute path…",
        "absoluteWorkspace": "Absolute workspace path",
        "scopeUnavailable": "This project’s skill list could not be loaded."
      },
      "zh": {
        "title": "技能策略",
        "intro": "按上下文设置技能的调用方式。规则从上到下匹配；对每个技能，最后一条已启用且匹配的规则生效。没有匹配规则的技能保持原行为。",
        "rules": "规则",
        "ruleCount": "规则数：{count}",
        "noRules": "还没有规则，所有技能保持原行为。",
        "addRule": "新增规则",
        "editRule": "编辑规则",
        "edit": "编辑",
        "editNamed": "编辑 {name}",
        "delete": "删除",
        "deleteNamed": "删除 {name}",
        "deletePrompt": "删除「{name}」？其他匹配规则仍可生效；如果没有匹配规则，技能将恢复原行为。",
        "confirmDelete": "删除规则",
        "cancel": "取消",
        "ruleName": "规则名称",
        "defaultRuleName": "规则 {number}",
        "enabled": "启用",
        "disabled": "已停用",
        "action": "动作",
        "manual": "仅手动调用",
        "native": "恢复原行为",
        "manualHint": "禁止模型主动调用所选技能。每个技能能否手动调用仍由其原配置决定。",
        "nativeHint": "恢复所选技能的原行为。要为较宽泛的规则设例外，可将这条规则放在后面。",
        "conditions": "匹配条件",
        "conditionsHint": "所有已填写的条件都必须匹配。留空代表不限。",
        "provider": "提供商",
        "model": "模型",
        "preset": "Agent 预设",
        "workspace": "工作区",
        "workspaceMatchHint": "请输入绝对路径。只精确匹配该目录，不包含子目录。",
        "any": "不限（留空）",
        "allContexts": "不限上下文",
        "confirmGlobal": "确认应用到当前 DSH 配置的所有会话",
        "unknownModel": "所选提供商未列出这个模型。请核对准确 ID；自定义模型仍可保存。",
        "inventoryHint": "调用状态汇总自已发现的模式；具体模式中的可用技能可能更少。",
        "skills": "技能",
        "discoveryWorkspace": "包含项目技能（可选）",
        "discoveryHint": "仅影响技能候选列表，不影响规则的生效范围。",
        "loadedScope": "当前技能范围：{workspace}",
        "defaultScope": "仅全局技能",
        "search": "搜索技能",
        "searchPlaceholder": "按名称或描述筛选",
        "selectVisible": "全选可见技能",
        "clearSelection": "清空选择",
        "selectionCount": "已选 {selected} 项 · 可见 {visible} 项 · 共 {total} 项",
        "skillCount": "技能数：{count}",
        "noneVisible": "没有符合搜索条件的技能。",
        "noSkills": "当前范围没有找到技能，请尝试其他工作区。",
        "outsideScope": "当前范围未找到，仍保留在此规则中。",
        "userOn": "可手动调用",
        "userOff": "不可手动调用",
        "modelOn": "模型可调用",
        "modelOff": "模型不可调用",
        "needSkills": "至少选择一个技能才能应用规则。",
        "applyRule": "应用规则",
        "saved": "规则已应用。",
        "deleted": "规则已删除。",
        "loading": "正在加载技能策略…",
        "discovering": "正在加载技能…",
        "saving": "正在保存…",
        "retry": "重试",
        "reload": "重新加载最新规则",
        "discardAndReload": "放弃草稿并加载最新规则",
        "conflict": "规则已在其他位置更新。请重新加载最新规则后再保存。",
        "conflictDraft": "当前草稿仍在。重新加载最新规则会放弃草稿。",
        "httpError": "技能策略请求失败（HTTP {status}）。",
        "hostError": "宿主拒绝了技能策略请求。",
        "networkError": "无法连接技能策略服务，请检查连接后重试。",
        "badResponse": "技能策略服务返回了无法识别的数据。",
        "anyWorkspace": "不限工作区",
        "missingWorkspace": "工作区已不可用",
        "customWorkspace": "按绝对路径匹配…",
        "absoluteWorkspace": "工作区绝对路径",
        "scopeUnavailable": "未能加载这个项目的技能列表。"
      }
    };

    const css = `
      .dsh-skill-policy { display: grid; gap: 20px; min-width: 0; color: var(--dsw-alias-label-primary); font-size: 14px; }
      .dsh-skill-policy :is(h2, h3, p, ul, ol) { margin: 0; }
      .dsh-skill-policy h2 { font-size: 20px; line-height: 1.3; }
      .dsh-skill-policy h3 { font-size: 15px; line-height: 1.4; }
      .dsh-skill-policy p, .dsh-skill-policy small { overflow-wrap: anywhere; line-height: 1.5; }
      .dsh-skill-policy .sp-stack { display: grid; gap: 10px; min-width: 0; }
      .dsh-skill-policy .sp-card { padding: 14px; border: 1px solid var(--dsw-alias-settings-card-stroke); border-radius: 12px; background: var(--dsw-alias-settings-card-fill); }
      .dsh-skill-policy .sp-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; min-width: 0; }
      .dsh-skill-policy .sp-between { justify-content: space-between; }
      .dsh-skill-policy .sp-muted { color: var(--dsw-alias-label-secondary); }
      .dsh-skill-policy .sp-error { color: var(--dsw-alias-state-error-primary); }
      .dsh-skill-policy .sp-success { color: var(--dsw-alias-label-primary); }
      .dsh-skill-policy .sp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); gap: 10px; }
      .dsh-skill-policy fieldset { display: grid; gap: 8px; border: 0; padding: 0; margin: 0; min-inline-size: 0; }
      .dsh-skill-policy legend { padding: 0; margin-bottom: 6px; font-weight: 600; }
      .dsh-skill-policy label.sp-field { display: grid; gap: 4px; min-width: 0; }
      .dsh-skill-policy .sp-field > span { font-weight: 600; }
      .dsh-skill-policy .sp-grow { flex: 1 1 160px; min-width: 0; }
      .dsh-skill-policy :is(input:not([type=checkbox]), select, button) {
        box-sizing: border-box; min-height: 32px; padding: 5px 9px; border-radius: 7px;
        border: 1px solid var(--dsw-alias-border-l4); background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary); font: inherit;
      }
      .dsh-skill-policy :is(input:not([type=checkbox]), select) { width: 100%; min-width: 0; }
      .dsh-skill-policy input::placeholder { color: var(--dsw-alias-label-tertiary); }
      .dsh-skill-policy input[type=checkbox] { inline-size: 15px; block-size: 15px; margin: 2px 0 0; accent-color: var(--dsw-alias-brand-primary-new-colorprimary-new-color); }
      .dsh-skill-policy :is(button, input[type=checkbox]) { cursor: pointer; }
      .dsh-skill-policy button:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-skill-policy button.sp-primary { color: var(--dsw-alias-label-primary-foreground); background: var(--dsw-alias-button-primary-fill); }
      .dsh-skill-policy button.sp-primary:hover:not(:disabled) { filter: brightness(0.89); }
      .dsh-skill-policy button.sp-danger { color: var(--dsw-alias-state-error-primary); }
      .dsh-skill-policy :disabled { cursor: default; opacity: 0.55; }
      .dsh-skill-policy :focus-visible { outline: 2px solid var(--dsw-alias-brand-primary-new-colorprimary-new-color); outline-offset: 2px; }
      .dsh-skill-policy .sp-rules { display: grid; gap: 8px; padding: 0; list-style: none; }
      .dsh-skill-policy .sp-rule-title { font-weight: 600; overflow-wrap: anywhere; }
      .dsh-skill-policy .sp-skill-list { max-height: 20rem; overflow: auto; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; padding: 2px; list-style: none; }
      .dsh-skill-policy .sp-skill-list li + li { border-top: 1px solid var(--dsw-alias-border-l1); }
      .dsh-skill-policy .sp-skill-row { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: 9px; padding: 8px; cursor: pointer; }
      .dsh-skill-policy .sp-skill-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .dsh-skill-policy .sp-skill-text { display: grid; gap: 2px; min-width: 0; overflow-wrap: anywhere; }
    `;

    async function postPolicy(input, signal) {
      let response;
      try {
        response = await fetch(API, {
          method: 'POST', credentials: 'same-origin', mode: 'same-origin', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(input), signal,
        });
      } catch {
        throw { key: 'networkError' };
      }
      const body = await response.json().catch(() => null);
      const detail = typeof body?.error === 'string' ? body.error : '';
      if (!response.ok) {
        if (response.status === 409 && input.action === 'save') throw { key: 'conflict', detail };
        throw { key: 'httpError', args: { status: response.status }, detail };
      }
      if (detail) throw { key: 'hostError', detail };
      if (!validResponse(body)) {
        throw { key: 'badResponse' };
      }
      return body;
    }

    function validResponse(body) {
      const records = (items, valid) => Array.isArray(items) && items.every(row => row && valid(row));
      const entry = row => typeof row.id === 'string' && typeof row.label === 'string';
      return Number.isSafeInteger(body?.revision) && body.revision >= 0 &&
        records(body.rules, rule => entry(rule) && typeof rule.enabled === 'boolean' &&
          (rule.mode === 'manual' || rule.mode === 'native') && rule.match && typeof rule.match === 'object' &&
          matchKeys.every(key => rule.match[key] === undefined || typeof rule.match[key] === 'string') &&
          Array.isArray(rule.skills) && rule.skills.every(name => typeof name === 'string')) &&
        records(body.skills, skill => typeof skill.name === 'string' && typeof skill.description === 'string' &&
          typeof skill.userInvocable === 'boolean' && typeof skill.modelInvocable === 'boolean') &&
        records(body.providers, provider => entry(provider) && records(provider.models, entry)) &&
        records(body.presets, entry) && records(body.workspaces, item => entry(item) && typeof item.path === 'string');
    }

    function makeRule(draft, fallbackLabel) {
      if (!draft.skills.length) return null;
      const match = {};
      for (const key of matchKeys) {
        const value = draft.match[key]?.trim();
        if (value) match[key] = value;
      }
      return {
        id: draft.id, label: draft.label.trim() || fallbackLabel,
        enabled: draft.enabled, match, skills: [...new Set(draft.skills)], mode: draft.mode,
      };
    }

    function upsertRule(rules, rule) {
      const index = rules.findIndex(item => item.id === rule.id);
      return index < 0 ? [...rules, rule] : rules.map((item, i) => i === index ? rule : item);
    }

    function newRuleId() {
      return `rule-${Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, '0')).join('')}`;
    }

    function button(label, onClick, props = {}) {
      return h('button', { type: 'button', onClick, ...props }, label);
    }

    function optionsList(id, entries) {
      return h('datalist', { id }, entries.map(({ id, label }) => h('option', { key: id, value: id, label })));
    }

    function idField({ label, value, onChange, placeholder, entries, listId, hint }) {
      return h('div', { className: 'sp-stack' },
        h('label', { className: 'sp-field' }, h('span', null, label),
          h('input', {
            type: 'text', value, list: listId, placeholder, autoComplete: 'off', spellCheck: false,
            onChange: event => onChange(event.target.value), 'aria-describedby': hint ? `${listId}-hint` : undefined,
          })),
        hint && h('small', { className: 'sp-muted', id: `${listId}-hint` }, hint),
        optionsList(listId, entries));
    }

    const CUSTOM_WORKSPACE = ':custom-path';

    function isAbsoluteWorkspace(value) {
      return /^(?:\/|[A-Za-z]:[\\/]|\\\\)/u.test(value?.trim() ?? '');
    }

    function workspaceLabel(value, workspaces, t) {
      const item = workspaces.find(row => row.id === value);
      if (!item) return isAbsoluteWorkspace(value) ? value : t('missingWorkspace');
      return workspaces.some(other => other.id !== item.id && other.label === item.label)
        ? `${item.label} · ${item.path}` : item.label;
    }

    function ruleWorkspaceId(value, workspaces) {
      const trimmed = value?.trim();
      if (!trimmed) return '';
      return workspaces.find(row => row.id === trimmed || row.path === trimmed)?.id ?? '';
    }

    function workspaceChoices(workspaces, t) {
      return workspaces.map(({ id }) => h('option', { key: id, value: id }, workspaceLabel(id, workspaces, t)));
    }

    function modelOptions(providers, chosenProvider) {
      const models = new Map();
      const providerId = chosenProvider?.trim();
      for (const provider of providers) {
        if (providerId && providerId !== provider.id) continue;
        for (const model of provider.models) {
          if (!models.has(model.id)) models.set(model.id, {
            id: model.id, label: providerId ? model.label : `${model.label} · ${provider.label}`,
          });
        }
      }
      return [...models.values()];
    }

    function visibleSkills(skills, selected, query) {
      const candidates = new Map(skills.map(skill => [skill.name, skill]));
      for (const name of selected) if (!candidates.has(name)) candidates.set(name, { name, unlisted: true });
      const needle = query.trim().toLowerCase();
      const visible = [...candidates.values()]
        .filter(skill => !needle || `${skill.name}\n${skill.description ?? ''}`.toLowerCase().includes(needle))
        .sort((a, b) => Number(!!a.unlisted) - Number(!!b.unlisted) || a.name.localeCompare(b.name));
      return { visible, total: candidates.size };
    }

    function Editor({ t, draft, setDraft, catalog, workspace, ruleWorkspace, wantedScope, retryDiscovery,
      busy, conflict, onCancel, onApply, position }) {
      const ids = useId();
      const nameRef = useRef(null);
      const [query, setQuery] = useState('');
      const [confirmGlobal, setConfirmGlobal] = useState(false);
      const needsGlobalConfirmation = draft.enabled && !matchKeys.some(key => draft.match[key]?.trim());
      const workspaceValue = draft.match.workspace ?? '';
      const isCustom = draft.customPath === true || isAbsoluteWorkspace(workspaceValue);
      const invalidPath = isCustom && !isAbsoluteWorkspace(workspaceValue);
      const missingWorkspace = workspaceValue && !isCustom && !catalog.workspaces.some(row => row.id === workspaceValue);
      const scopeReady = wantedScope === workspace;
      useEffect(() => { nameRef.current?.focus(); }, []);
      const { visible, total } = useMemo(() => visibleSkills(scopeReady ? catalog.skills : [], draft.skills, query), [scopeReady, catalog.skills, draft.skills, query]);
      const selected = useMemo(() => new Set(draft.skills), [draft.skills]);
      const allVisibleSelected = visible.every(skill => selected.has(skill.name));
      const models = useMemo(() => modelOptions(catalog.providers, draft.match.provider), [catalog.providers, draft.match.provider]);
      const activeWorkspace = workspace ? workspaceLabel(workspace, catalog.workspaces, t) : t('defaultScope');
      const defaultLabel = t('defaultRuleName', { number: position });
      const toggle = name => setDraft(prev => ({
        ...prev, skills: prev.skills.includes(name) ? prev.skills.filter(item => item !== name) : [...prev.skills, name],
      }));
      const changeMatch = key => value => {
        setConfirmGlobal(false);
        setDraft(prev => ({ ...prev, match: { ...prev.match, [key]: value } }));
      };
      const modelMismatch = draft.match.provider?.trim() && draft.match.model?.trim() && models.length > 0 &&
        !models.some(item => item.id === draft.match.model.trim());
      const matchOptions = { provider: catalog.providers, model: models, preset: catalog.presets };
      const changeWorkspace = event => {
        const value = event.target.value;
        setConfirmGlobal(false);
        setDraft(prev => ({ ...prev, projectSource: '', customPath: value === CUSTOM_WORKSPACE,
          match: { ...prev.match, workspace: value === CUSTOM_WORKSPACE ? '' : value } }));
      };
      const controlsLocked = !!busy && busy !== 'discover';
      const change = key => event => {
        const value = key === 'enabled' ? event.target.checked : event.target.value;
        setDraft(prev => ({ ...prev, [key]: value }));
      };

      return h('section', { className: 'sp-card sp-stack', 'aria-labelledby': `${ids}-editor` },
      h('h3', { id: `${ids}-editor` }, t(draft.existing ? 'editRule' : 'addRule')),
      h('fieldset', { disabled: busy },
        h('div', { className: 'sp-grid' },
          h('label', { className: 'sp-field' }, h('span', null, t('ruleName')),
            h('input', { type: 'text', ref: nameRef, value: draft.label, placeholder: defaultLabel, onChange: change('label') })),
          h('label', { className: 'sp-field' }, h('span', null, t('action')),
            h('select', { value: draft.mode, onChange: change('mode'), 'aria-describedby': `${ids}-mode` },
              h('option', { value: 'manual' }, t('manual')), h('option', { value: 'native' }, t('native'))))),
        h('p', { className: 'sp-muted', id: `${ids}-mode` }, t(draft.mode === 'manual' ? 'manualHint' : 'nativeHint')),
        h('label', { className: 'sp-row' }, h('input', { type: 'checkbox', checked: draft.enabled, onChange: change('enabled') }), t('enabled'))),
      h('fieldset', { disabled: controlsLocked },
        h('legend', null, t('conditions')),
        h('p', { className: 'sp-muted' }, t('conditionsHint')),
        h('div', { className: 'sp-grid' },
          ...['provider', 'model', 'preset'].map(key => h(idField, {
            key, label: t(key), listId: `${ids}-${key}`, entries: matchOptions[key],
            value: draft.match[key] ?? '', onChange: changeMatch(key), placeholder: t('any'),
            hint: key === 'model' && modelMismatch ? t('unknownModel') : undefined,
          })),
          h('label', { className: 'sp-field' }, h('span', null, t('workspace')),
            h('select', { value: isCustom ? CUSTOM_WORKSPACE : workspaceValue, onChange: changeWorkspace },
              h('option', { value: '' }, t('anyWorkspace')),
              missingWorkspace && h('option', { value: workspaceValue }, t('missingWorkspace')),
              ...workspaceChoices(catalog.workspaces, t),
              h('option', { value: CUSTOM_WORKSPACE }, t('customWorkspace'))))),
        isCustom && h('label', { className: 'sp-field' }, h('span', null, t('absoluteWorkspace')),
          h('input', { value: workspaceValue, onChange: event => changeMatch('workspace')(event.target.value),
            spellCheck: false, autoComplete: 'off', 'aria-invalid': invalidPath, 'aria-describedby': `${ids}-path` }),
          h('small', { id: `${ids}-path`, className: 'sp-muted' }, t('workspaceMatchHint'))),
        needsGlobalConfirmation && h('label', { className: 'sp-row' }, h('input', {
          type: 'checkbox', checked: confirmGlobal, onChange: event => setConfirmGlobal(event.target.checked),
        }), t('confirmGlobal'))),
      h('fieldset', { disabled: controlsLocked },
        h('legend', null, t('skills')),
        !workspaceValue && !isCustom && catalog.workspaces.length > 0 && h('div', { className: 'sp-stack' },
          h('div', { className: 'sp-row' },
            h('label', { htmlFor: `${ids}-project-source` }, h('strong', null, t('discoveryWorkspace'))),
            h('small', { className: 'sp-muted', id: `${ids}-discovery-hint` }, t('discoveryHint'))),
          h('select', { id: `${ids}-project-source`, value: draft.projectSource ?? '', 'aria-describedby': `${ids}-discovery-hint`,
            onChange: event => {
              const projectSource = event.target.value;
              setDraft(prev => ({ ...prev, projectSource }));
            } },
            h('option', { value: '' }, t('defaultScope')),
            ...workspaceChoices(catalog.workspaces, t))),
        (ruleWorkspace || !scopeReady) && h('div', { className: 'sp-row' },
          h('small', { className: 'sp-muted', role: 'status' },
            scopeReady ? t('loadedScope', { workspace: activeWorkspace }) : t(busy === 'discover' ? 'discovering' : 'scopeUnavailable')),
          !scopeReady && !busy && button(t('retry'), retryDiscovery)),
        scopeReady && h('p', { className: 'sp-muted' }, t('inventoryHint')),
        h('label', { className: 'sp-field' }, h('span', null, t('search')),
          h('input', {
            type: 'search', value: query, placeholder: t('searchPlaceholder'), onChange: event => setQuery(event.target.value),
          })),
        h('div', { className: 'sp-row' },
          button(t('selectVisible'), () => setDraft(prev => ({
            ...prev, skills: [...new Set([...prev.skills, ...visible.map(skill => skill.name)])],
          })), { disabled: !scopeReady || allVisibleSelected }),
          button(t('clearSelection'), () => setDraft(prev => ({ ...prev, skills: [] })), { disabled: !selected.size })),
        h('p', { role: 'status', className: 'sp-muted' }, t('selectionCount', { selected: selected.size, visible: visible.length, total })),
        visible.length ? h('ul', { className: 'sp-skill-list' }, visible.map(skill => h('li', { key: skill.name },
          h('label', { className: 'sp-skill-row' },
            h('input', { type: 'checkbox', checked: selected.has(skill.name), onChange: () => toggle(skill.name), 'aria-label': skill.name }),
            h('span', { className: 'sp-skill-text' },
              h('strong', null, skill.name),
              skill.description && h('small', { className: 'sp-muted' }, skill.description),
              h('small', { className: 'sp-muted' }, skill.unlisted ? t('outsideScope') :
                `${t(skill.userInvocable ? 'userOn' : 'userOff')} · ${t(skill.modelInvocable ? 'modelOn' : 'modelOff')}`)))))) :
          scopeReady && h('p', { className: 'sp-muted' }, t(total ? 'noneVisible' : 'noSkills'))),
      h('div', { className: 'sp-row' },
        button(t(busy === 'save' ? 'saving' : 'applyRule'), () => {
          const rule = makeRule(draft, defaultLabel);
          if (rule) onApply(rule);
        }, {
          className: 'sp-primary', disabled: !!busy || conflict || invalidPath || !selected.size || (needsGlobalConfirmation && !confirmGlobal),
          'aria-describedby': selected.size ? undefined : `${ids}-empty`,
        }),
        button(t('cancel'), onCancel, { disabled: controlsLocked }),
        !selected.size && h('small', { className: 'sp-muted', id: `${ids}-empty` }, t('needSkills'))));
    }

    function RuleList({ t, rules, workspaces, busy, onAdd, onEdit, onDelete, pendingDelete, setPendingDelete }) {
      const ids = useId();
      return h('section', { 'aria-labelledby': ids, className: 'sp-stack' },
        h('div', { className: 'sp-row sp-between' },
          h('div', { className: 'sp-row' }, h('h3', { id: ids }, t('rules')),
            h('small', { className: 'sp-muted' }, t('ruleCount', { count: rules.length }))),
          button(t('addRule'), onAdd, { disabled: busy || !!pendingDelete, className: 'sp-primary' })),
        !rules.length && h('p', { className: 'sp-muted sp-card' }, t('noRules')),
        !!rules.length && h('ol', { className: 'sp-rules' }, rules.map((rule, index) => {
          const label = rule.label || t('defaultRuleName', { number: index + 1 });
          const fields = matchKeys.filter(key => rule.match[key]).map(key =>
            `${t(key)}: ${key === 'workspace' ? workspaceLabel(rule.match[key], workspaces, t) : rule.match[key]}`);
          return h('li', { key: rule.id, className: 'sp-card sp-stack' },
            h('div', { className: 'sp-row sp-between' },
              h('p', { className: 'sp-rule-title' }, `${index + 1}. ${label}`),
              h('div', { className: 'sp-row' },
                button(t('edit'), () => onEdit(rule, index), { disabled: busy || !!pendingDelete, 'aria-label': t('editNamed', { name: label }) }),
                button(t('delete'), () => setPendingDelete(rule.id), { disabled: busy || !!pendingDelete, className: 'sp-danger', 'aria-label': t('deleteNamed', { name: label }) }))),
            h('p', null, `${t(rule.mode)} · ${t(rule.enabled ? 'enabled' : 'disabled')} · ${t('skillCount', { count: rule.skills.length })}`),
            h('small', { className: 'sp-muted' }, fields.length ? fields.join(' · ') : t('allContexts')),
            h('small', { className: 'sp-muted' }, rule.skills.join(', ')),
            pendingDelete === rule.id && h('div', { className: 'sp-stack' },
              h('p', null, t('deletePrompt', { name: label })),
              h('div', { className: 'sp-row' },
                button(t('confirmDelete'), () => onDelete(rule.id), { disabled: busy, className: 'sp-danger' }),
                button(t('cancel'), () => setPendingDelete(null), { disabled: busy }))));
        })));
    }

    function SkillPolicySection({ t }) {
      const ids = useId();
      const [ruleset, setRuleset] = useState(null);
      const [catalog, setCatalog] = useState(null);
      const [workspace, setWorkspace] = useState('');
      const [draft, setDraft] = useState(null);
      const [pendingDelete, setPendingDelete] = useState(null);
      const [busy, setBusy] = useState('load');
      const [error, setError] = useState(null);
      const [conflict, setConflict] = useState(false);
      const [notice, setNotice] = useState(null);
      const request = useRef(null);
      const alertRef = useRef(null);
      useEffect(() => { if (error) alertRef.current?.focus(); }, [error]);

      const run = useCallback(async (phase, input, onSuccess) => {
        if (request.current) {
          if (phase !== 'discover' || request.current.phase !== 'discover') return;
          request.current.abort.abort();
        }
        const abort = new AbortController();
        request.current = { phase, abort };
        setBusy(phase);
        setError(null);
        setNotice(null);
        try {
          const result = await postPolicy(input, abort.signal);
          if (!abort.signal.aborted) onSuccess(result);
        } catch (failure) {
          if (!abort.signal.aborted) {
            if (failure?.key === 'conflict') setConflict(true);
            setError(failure?.key ? failure : { key: 'badResponse' });
          }
        } finally {
          if (request.current?.abort === abort) {
            request.current = null;
            setBusy(null);
          }
        }
      }, []);

      const load = useCallback((scope, discoveryOnly = false) => {
        run(discoveryOnly ? 'discover' : 'load', { action: 'load', ...(scope ? { workspace: scope } : {}) }, result => {
          setCatalog(result);
          setWorkspace(scope);
          // A workspace lookup must not rebase stale edits on a newer rules revision.
          if (!discoveryOnly) {
            setRuleset({ rules: result.rules, revision: result.revision });
            setConflict(false);
            setDraft(null);
            setPendingDelete(null);
          }
        });
      }, [run]);

      useEffect(() => {
        load('');
        return () => {
          request.current?.abort.abort();
          request.current = null;
        };
      }, [load]);

      const ruleWorkspace = ruleWorkspaceId(draft?.match.workspace, catalog?.workspaces ?? []);
      const wantedScope = draft ? ruleWorkspace || (!draft.match.workspace && !draft.customPath ? draft.projectSource ?? '' : '') : null;
      useEffect(() => {
        if (wantedScope !== null && wantedScope !== workspace) {
          load(wantedScope, true);
        } else if (request.current?.phase === 'discover') {
          request.current.abort.abort();
          request.current = null;
          setBusy(null);
        }
      }, [load, wantedScope, workspace]);

      function save(rules, success) {
        if (!ruleset || conflict) return;
        run('save', { action: 'save', rules, revision: ruleset.revision }, result => {
          setCatalog(result);
          setWorkspace('');
          setRuleset({ rules: result.rules, revision: result.revision });
          setDraft(null);
          setPendingDelete(null);
          setNotice(success);
        });
      }

      const failure = error ?? (conflict ? { key: 'conflict' } : null);
      return h('section', { className: 'dsh-skill-policy', 'aria-labelledby': ids },
        h('style', null, css),
        h('header', { className: 'sp-stack' }, h('h2', { id: ids }, t('title')), h('p', { className: 'sp-muted' }, t('intro'))),
        busy && h('p', { role: 'status', className: 'sp-muted' }, t(busy === 'save' ? 'saving' : busy === 'discover' ? 'discovering' : 'loading')),
        failure && h('div', { className: 'sp-card sp-stack' },
          h('div', { ref: alertRef, tabIndex: -1, role: 'alert', className: 'sp-stack sp-error' },
            h('p', null, t(failure.key, failure.args)), failure.detail && h('p', null, failure.detail),
            conflict && draft && h('p', null, t('conflictDraft'))),
          h('div', { className: 'sp-row' },
            conflict && button(t(draft ? 'discardAndReload' : 'reload'), () => load(''), { disabled: !!busy }),
            !ruleset && !conflict && button(t('retry'), () => load(''), { disabled: !!busy }))),
        notice && h('p', { role: 'status', className: 'sp-success' }, t(notice)),
        ruleset && catalog && (draft
          ? h(Editor, {
            t, draft, setDraft, catalog, workspace, ruleWorkspace, wantedScope, busy, conflict,
            position: draft.position, retryDiscovery: () => load(wantedScope, true),
            onCancel: () => { setDraft(null); setError(null); },
            onApply: rule => save(upsertRule(ruleset.rules, rule), 'saved'),
          })
          : h(RuleList, {
            t, rules: ruleset.rules, workspaces: catalog.workspaces, busy: !!busy || conflict, pendingDelete, setPendingDelete,
            onAdd: () => {
              setNotice(null);
              setError(null);
              setDraft({ id: newRuleId(), label: '', enabled: true, match: {}, skills: [], mode: 'manual', position: ruleset.rules.length + 1 });
            },
            onEdit: (rule, index) => { setNotice(null); setError(null); setDraft({ ...rule, existing: true, position: index + 1 }); },
            onDelete: id => save(ruleset.rules.filter(rule => rule.id !== id), 'deleted'),
          })));
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'skill-policy: dictionaries');
        const t = ctx.locale.bind(NS);
        ctx.slots.inject('settings.section', () => ctx.slots.register({
          name: 'settings.section', id: 'skill-policy', order: 25, label: () => t('title'), locale: NS,
        }, SkillPolicySection));
      },
    };
  },
});
