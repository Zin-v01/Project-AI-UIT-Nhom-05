/* =========================================================================
 * BỘ TÔ MÀU CÚ PHÁP (SYNTAX HIGHLIGHTER) – CHUẨN VISUAL STUDIO (Sample/Code_color.png)
 * Hỗ trợ: Mã giả (pseudo), C++ (cpp), C (c), Python (python), Java (java), Rust (rust)
 * Bảng màu mặc định (Light+ theo Code_color.png):
 *  - Preprocessor / Control flow (#include, using, return, new, if, for, while): #af00db (tím)
 *  - Type / Decl keywords (struct, int, void, nullptr, class, let, fn, def): #0000ff (xanh dương)
 *  - Types / Classes / Namespaces (Node, std, vector, String, BinaryHeap...): #267f99 (xanh ngọc)
 *  - Functions (initNode, hanoi, quickSort, main...): #795e26 (nâu vàng)
 *  - Strings và <headers>: #a31515 (đỏ gạch)
 *  - Comments (// ..., # ..., block comments): #008000 (xanh lá)
 *  - Numbers: #098658 (xanh lục đậm)
 * ========================================================================= */
(function () {
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const CTRL_KW = new Set([
    'if', 'else', 'elif', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'continue',
    'return', 'try', 'catch', 'except', 'finally', 'throw', 'raise', 'yield', 'new', 'delete',
    'using', 'namespace', 'import', 'from', 'as', 'use', 'match', 'loop', 'in', 'with', 'pass',
    'goto', 'await', 'async', 'then', 'end', 'until', 'repeat', 'and', 'or', 'not', 'to', 'downto'
  ]);

  const DECL_KW = new Set([
    'int', 'long', 'short', 'float', 'double', 'char', 'bool', 'boolean', 'void', 'auto', 'var',
    'const', 'static', 'struct', 'class', 'enum', 'union', 'typedef', 'typename', 'template',
    'public', 'private', 'protected', 'final', 'extends', 'implements', 'interface', 'abstract',
    'unsigned', 'signed', 'size_t', 'nullptr', 'null', 'NULL', 'None', 'true', 'false', 'True', 'False',
    'this', 'self', 'super', 'def', 'lambda', 'global', 'nonlocal', 'fn', 'let', 'mut', 'pub',
    'impl', 'trait', 'mod', 'where', 'ref', 'move', 'usize', 'isize', 'i32', 'i64', 'u32', 'u64',
    'f32', 'f64', 'str', 'sizeof', 'extern', 'inline', 'virtual', 'override', 'explicit', 'package',
    'function', 'procedure', 'algorithm', 'khong', 'rong', 'hoac', 'va'
  ]);

  const BUILTIN_TYPES = new Set([
    'std', 'string', 'String', 'vector', 'Vec', 'queue', 'stack', 'deque', 'list', 'List', 'ArrayList',
    'LinkedList', 'PriorityQueue', 'BinaryHeap', 'HashMap', 'HashSet', 'BTreeMap', 'VecDeque',
    'map', 'unordered_map', 'set', 'pair', 'tuple', 'priority_queue', 'Arrays', 'Collections',
    'Comparator', 'System', 'Math', 'Integer', 'Double', 'Scanner', 'Option', 'Some', 'Result',
    'Reverse', 'Box', 'Node', 'BTreeNode', 'AVLNode', 'Edge', 'Graph', 'Main', 'DSU', 'heapq',
    'math', 'random', 'sys', 'collections', 'inf', 'INT_MAX', 'MAX', 'INF', 'EOF'
  ]);

  function detectLang(code, hint) {
    if (hint && ['pseudo', 'cpp', 'c', 'python', 'java', 'rust'].includes(hint)) return hint;
    const s = String(code || '');
    if (/\bfn\s+\w+\s*\(|println!|let\s+mut\b|BinaryHeap::|Vec</.test(s)) return 'rust';
    if (/\bpublic\s+class\b|System\.out\.|ArrayList<|PriorityQueue</.test(s)) return 'java';
    if (/#include\s*<iostream>|using\s+namespace\s+std|vector<|cout\s*<</.test(s)) return 'cpp';
    if (/#include\s*<stdio\.h>|printf\s*\(|malloc\s*\(|scanf\s*\(/.test(s)) return 'c';
    if (/\bdef\s+\w+\s*\(|import\s+heapq|print\s*\(f?"/.test(s)) return 'python';
    if (/←|→|≤|≥|≠|∀|∃|while\s+.*:|for\s+.*:|function\s+\w+/i.test(s)) return 'pseudo';
    return 'cpp';
  }

  function highlightLine(rawLine, lang, inBlockComment) {
    let i = 0, n = rawLine.length, out = '';
    const isPy = lang === 'python' || lang === 'pseudo';
    const isCStyle = lang === 'cpp' || lang === 'c' || lang === 'java' || lang === 'rust';

    // Nếu đang ở trong /* ... */ từ dòng trước
    if (inBlockComment) {
      const end = rawLine.indexOf('*/');
      if (end === -1) return { html: `<span class="tk-com">${esc(rawLine)}</span>`, inBlock: true };
      out += `<span class="tk-com">${esc(rawLine.slice(0, end + 2))}</span>`;
      i = end + 2;
      inBlockComment = false;
    }

    // Dòng chỉ thị tiền xử lý #include / #define (C / C++)
    if ((lang === 'cpp' || lang === 'c') && /^\s*#\s*\w+/.test(rawLine) && i === 0) {
      const m = rawLine.match(/^(\s*)(#\s*\w+)(\s*)(<[^>\n]+>|"[^"\n]+")?(.*)$/);
      if (m) {
        out += esc(m[1]) + `<span class="tk-pre">${esc(m[2])}</span>` + esc(m[3]);
        if (m[4]) out += `<span class="tk-str">${esc(m[4])}</span>`;
        if (m[5]) out += highlightLine(m[5], lang, false).html;
        return { html: out, inBlock: false };
      }
    }

    while (i < n) {
      const ch = rawLine[i];
      const next = rawLine[i + 1] || '';

      // Comment // ...
      if (ch === '/' && next === '/') {
        out += `<span class="tk-com">${esc(rawLine.slice(i))}</span>`;
        break;
      }
      // Block comment /* ... */
      if (ch === '/' && next === '*') {
        const end = rawLine.indexOf('*/', i + 2);
        if (end === -1) {
          out += `<span class="tk-com">${esc(rawLine.slice(i))}</span>`;
          inBlockComment = true;
          break;
        }
        out += `<span class="tk-com">${esc(rawLine.slice(i, end + 2))}</span>`;
        i = end + 2;
        continue;
      }
      // Python / Pseudo comment # ...
      if (isPy && ch === '#') {
        out += `<span class="tk-com">${esc(rawLine.slice(i))}</span>`;
        break;
      }
      // Rust attribute #[...]
      if (lang === 'rust' && ch === '#' && next === '[') {
        const end = rawLine.indexOf(']', i + 2);
        if (end !== -1) {
          out += `<span class="tk-pre">${esc(rawLine.slice(i, end + 1))}</span>`;
          i = end + 1;
          continue;
        }
      }
      // String literals "..." hoặc '...' (trừ lifetime Rust như 'a)
      if (ch === '"' || (ch === "'" && !(lang === 'rust' && /[a-zA-Z_]/.test(next) && rawLine[i + 2] !== "'"))) {
        let j = i + 1;
        while (j < n && rawLine[j] !== ch) {
          if (rawLine[j] === '\\') j++;
          j++;
        }
        if (j < n) j++;
        out += `<span class="tk-str">${esc(rawLine.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      // Numbers (including 1e9, 1_000_000, 0xFF, 3.14)
      if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(rawLine[i - 1]))) {
        let j = i;
        if (ch === '0' && (next === 'x' || next === 'X')) {
          j += 2;
          while (j < n && /[0-9a-fA-F_]/.test(rawLine[j])) j++;
        } else {
          while (j < n && /[0-9_]/.test(rawLine[j])) j++;
          if (rawLine[j] === '.' && /[0-9]/.test(rawLine[j + 1] || '')) {
            j++;
            while (j < n && /[0-9_]/.test(rawLine[j])) j++;
          }
          if ((rawLine[j] === 'e' || rawLine[j] === 'E') && /[0-9+\-]/.test(rawLine[j + 1] || '')) {
            j++;
            if (rawLine[j] === '+' || rawLine[j] === '-') j++;
            while (j < n && /[0-9]/.test(rawLine[j])) j++;
          }
        }
        out += `<span class="tk-num">${esc(rawLine.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      // Identifiers / Keywords / Types / Functions
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(rawLine[j])) j++;
        const word = rawLine.slice(i, j);
        // Rust macro!
        if (lang === 'rust' && rawLine[j] === '!') {
          out += `<span class="tk-fn">${esc(word + '!')}</span>`;
          i = j + 1;
          continue;
        }
        // Lookahead non-space char to detect function call/def
        let k = j;
        while (k < n && rawLine[k] === ' ') k++;
        const isCall = rawLine[k] === '(';

        if (CTRL_KW.has(word)) {
          out += `<span class="tk-ctrl">${esc(word)}</span>`;
        } else if (DECL_KW.has(word)) {
          out += `<span class="tk-kw">${esc(word)}</span>`;
        } else if (BUILTIN_TYPES.has(word) || (/^[A-Z][A-Za-z0-9_]*$/.test(word) && !isCall)) {
          out += `<span class="tk-type">${esc(word)}</span>`;
        } else if (isCall) {
          out += `<span class="tk-fn">${esc(word)}</span>`;
        } else {
          out += esc(word);
        }
        i = j;
        continue;
      }
      // Brackets matching VS Code bracket pair coloring
      if (ch === '{' || ch === '}' || ch === '(' || ch === ')' || ch === '[' || ch === ']') {
        out += `<span class="tk-brk">${esc(ch)}</span>`;
        i++;
        continue;
      }
      // Operators and symbols (including arrows ->, <-, ←, →)
      if (isCStyle && ch === '-' && next === '>') {
        out += `<span class="tk-op">-&gt;</span>`;
        i += 2;
        continue;
      }
      if ('←→≤≥≠∞'.includes(ch)) {
        out += `<span class="tk-op">${esc(ch)}</span>`;
        i++;
        continue;
      }
      out += esc(ch);
      i++;
    }
    return { html: out, inBlock: inBlockComment };
  }

  function highlight(code, langHint) {
    const lang = detectLang(code, langHint);
    const lines = String(code || '').split('\n');
    let inBlock = false;
    return lines.map(line => {
      const r = highlightLine(line, lang, inBlock);
      inBlock = r.inBlock;
      return r.html;
    }).join('\n');
  }

  function highlightSingleLine(line, langHint) {
    return highlightLine(String(line || ''), langHint || 'pseudo', false).html;
  }

  window.Syntax = { highlight, highlightSingleLine, detectLang };
})();
