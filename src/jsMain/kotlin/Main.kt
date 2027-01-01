@file:Suppress("UnsafeCastFromDynamic")

private val browser = js("window")
private val document = js("document")
private val json = js("JSON")
private val navigator = js("navigator")
private const val savedKey = "kwd-saved-signs"
private const val pageSize = 24
private const val siteUrl = "https://weikwd.pages.dev"

private val categoryLabels = linkedMapOf(
    "Warning Signs" to "សញ្ញាព្រមាន",
    "Prohibitory Signs" to "សញ្ញាហាមឃាត់",
    "Informative Signs" to "សញ្ញាផ្តល់ព័ត៌មាន",
    "Supplementary Signs" to "សញ្ញាបន្ថែម",
    "Longitudinal Markings" to "គំនូសតាមបណ្តោយ",
    "Temporary Signs" to "សញ្ញាបណ្តោះអាសន្ន",
    "Traffic Lights" to "ភ្លើងសញ្ញាចរាចរណ៍",
    "Priority Signs" to "សញ្ញាអាទិភាព",
    "Sign Posts" to "បង្គោលសញ្ញា",
    "Other Road Markings" to "គំនូសផ្លូវផ្សេងៗ",
    "Arrows Markings" to "គំនូសព្រួញ",
    "Street Name Signs" to "ស្លាកឈ្មោះផ្លូវ",
    "Traffic Police Signals" to "សញ្ញានគរបាលចរាចរណ៍",
    "Buildup Area Boundary Signs" to "សញ្ញាព្រំប្រទល់ទីប្រជុំជន",
    "Transverse Markings" to "គំនូសកាត់ទទឹង",
)

private class Sign(val raw: dynamic) {
    val meta: dynamic = raw.sign_metadata
    val code: String = meta.topic_code as String
    val group: String = meta.sub_group as String
    val nameKm: String = meta.name_km as String
    val nameEn: String = meta.name_en as String
    val descriptionKm: String = meta.description_km as String
    val descriptionEn: String = meta.description_en as String
    val imageFile: String = meta.media.primary_image_code as String
    val index: Int = raw.index as Int
    val href: String get() = "/signs/${code.lowercase()}/"
    fun imageUrl(): String = "https://res.cloudinary.com/dpgivqzrl/image/upload/v${imageVersions[imageFile]}/$imageFile"
}

private var signs = emptyList<Sign>()
private var imageVersions: dynamic = null
private var query = ""
private var category = "all"
private var savedOnly = false
private var page = 1
private var saved = mutableSetOf<String>()
private var navPanel = ""
private var settingsSelected = false
private var showEnglishNames = true
private var reduceMotion = false

private fun esc(value: String): String = value.replace("&", "&amp;").replace("<", "&lt;")
    .replace(">", "&gt;").replace("\"", "&quot;").replace("'", "&#39;")

private fun latinNumber(value: Int): String = value.toString()
private fun label(group: String): String = categoryLabels[group] ?: group
private fun str(value: dynamic): String = value as String
private fun rawArray(value: dynamic): Array<dynamic> = value.unsafeCast<Array<dynamic>>()
private fun codeSpan(role: String, value: String) = "<span class='code-$role'>${esc(value)}</span>"

private fun highlightJson(value: String): String = buildString {
    var i = 0
    while (i < value.length) {
        val start = i
        when {
            value[i] == '"' -> {
                i++
                while (i < value.length) {
                    if (value[i] == '\\') { i += 2; continue }
                    if (value[i++] == '"') break
                }
                val end = i.coerceAtMost(value.length)
                var following = end
                while (following < value.length && value[following].isWhitespace()) following++
                append(codeSpan(if (following < value.length && value[following] == ':') "key" else "string", value.substring(start, end)))
            }
            value[i].isDigit() || (value[i] == '-' && i + 1 < value.length && value[i + 1].isDigit()) -> {
                i++
                while (i < value.length && value[i] in "0123456789.eE+-") i++
                append(codeSpan("number", value.substring(start, i)))
            }
            value[i].isLetter() -> {
                i++
                while (i < value.length && value[i].isLetter()) i++
                val word = value.substring(start, i)
                append(if (word in listOf("true", "false", "null")) codeSpan("keyword", word) else esc(word))
            }
            value[i] in "{}[]:," -> { append(codeSpan("punctuation", value[i].toString())); i++ }
            else -> { append(esc(value[i].toString())); i++ }
        }
    }
}

private fun highlightPrompt(value: String): String = buildString {
    var i = 0
    while (i < value.length) {
        val start = i
        when {
            value[i] == '"' -> {
                i++
                while (i < value.length) {
                    if (value[i] == '\\') { i += 2; continue }
                    if (value[i++] == '"') break
                }
                append(codeSpan("string", value.substring(start, i.coerceAtMost(value.length))))
            }
            value[i].isDigit() -> {
                i++
                while (i < value.length && (value[i].isDigit() || value[i] == '.')) i++
                append(codeSpan("number", value.substring(start, i)))
            }
            value[i] in ":;,()" -> { append(codeSpan("punctuation", value[i].toString())); i++ }
            value[i].isLetter() -> {
                i++
                while (i < value.length && value[i].isLetter()) i++
                val word = value.substring(start, i)
                append(if (word in listOf("SCENE", "CHARACTERS", "NEGATIVE")) codeSpan("keyword", word) else esc(word))
            }
            else -> { append(esc(value[i].toString())); i++ }
        }
    }
}
private fun icon(name: String): String {
    val paths = when (name) {
        "bookmark" -> "<path d='M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z'/>"
        "search" -> "<circle cx='10.8' cy='10.8' r='6.8'/><path d='m16 16 5 5'/>"
        "left" -> "<path d='m14.5 5-7 7 7 7M8 12h13'/>"
        "right" -> "<path d='m9.5 5 7 7-7 7M16 12H3'/>"
        "copy" -> "<rect x='8' y='8' width='12' height='12' rx='2'/><path d='M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3'/>"
        "check" -> "<path d='m4 12 5 5L20 6'/>"
        "download" -> "<path d='M12 3v12m-4-4 4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3'/>"
        "grid" -> "<rect x='3' y='3' width='7' height='7' rx='1.5'/><rect x='14' y='3' width='7' height='7' rx='1.5'/><rect x='3' y='14' width='7' height='7' rx='1.5'/><rect x='14' y='14' width='7' height='7' rx='1.5'/>"
        "menu" -> "<path d='M5 7h14M5 12h14M5 17h14'/>"
        "gear" -> "<path d='M10 2h4l.5 2.2 1.8.8 2-1.1 2.8 2.8-1.1 2 .8 1.8L23 11v4l-2.2.5-.8 1.8 1.1 2-2.8 2.8-2-1.1-1.8.8L14 24h-4l-.5-2.2-1.8-.8-2 1.1-2.8-2.8 1.1-2-.8-1.8L1 15v-4l2.2-.5.8-1.8-1.1-2 2.8-2.8 2 1.1 1.8-.8L10 2Z' transform='translate(1 -1) scale(.92)'/><circle cx='12' cy='12' r='3'/>"
        else -> "<path d='M4 15h16l-2-6H6l-2 6Zm2 0v3m12-3v3M8 9l2-4h4l2 4'/><circle cx='7' cy='15' r='1'/><circle cx='17' cy='15' r='1'/>"
    }
    return "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>$paths</svg>"
}

private fun setMetadata(title: String, description: String, href: String) {
    document.title = title
    document.querySelector("meta[name='description']").setAttribute("content", description)
    document.querySelector("link[rel='canonical']").setAttribute("href", "$siteUrl$href")
}

private fun loadSaved() {
    try {
        val stored = browser.localStorage.getItem(savedKey)
        if (stored != null) saved = rawArray(json.parse(stored)).mapNotNull { it as? String }.toMutableSet()
    } catch (_: Throwable) { /* Storage may be unavailable. */ }
}

private fun loadSettings() {
    try {
        showEnglishNames = browser.localStorage.getItem("wei-show-english-names") != "false"
        reduceMotion = browser.localStorage.getItem("wei-reduce-motion") == "true"
    } catch (_: Throwable) { }
    applySettings()
}

private fun applySettings() {
    document.documentElement.classList.toggle("hide-english-names", !showEnglishNames)
    document.documentElement.classList.toggle("reduce-motion", reduceMotion)
}

private fun navMarkup(): String {
    val onHome = str(browser.location.pathname) == "/"
    val panel = when (navPanel) {
        "menu" -> """<div class="quick-popover" id="quick-menu" role="group" aria-label="ម៉ឺនុយ"><a href="/" class="quick-menu-link">ទំព័រដើម</a><a href="/privacy/" class="quick-menu-link">គោលការណ៍ឯកជនភាព</a><button type="button" class="quick-menu-link" data-action="nav-settings">${icon("gear")}<span>ការកំណត់</span></button></div>"""
        "settings" -> """<div class="quick-popover quick-settings" id="quick-settings" role="group" aria-label="ការកំណត់"><h2>ការកំណត់</h2><button type="button" class="quick-setting" data-action="toggle-english" aria-pressed="$showEnglishNames"><span>បង្ហាញអត្ថបទអង់គ្លេស</span><span class="quick-switch" aria-hidden="true"></span></button><button type="button" class="quick-setting" data-action="toggle-motion" aria-pressed="$reduceMotion"><span>កាត់បន្ថយចលនា</span><span class="quick-switch" aria-hidden="true"></span></button><button type="button" class="quick-menu-link quick-back" data-action="nav-back">${icon("left")}<span>ត្រឡប់ទៅម៉ឺនុយ</span></button></div>"""
        else -> ""
    }
    return """<nav class="quick-nav" id="quick-nav" aria-label="ផ្លូវកាត់">$panel<div class="quick-pill"><a href="/" class="quick-action ${if (onHome && !savedOnly) "is-current" else ""}" aria-label="ទំព័រដើម" title="ទំព័រដើម" ${if (onHome && !savedOnly) "aria-current='page'" else ""}>${icon("grid")}</a><button type="button" class="quick-action ${if (onHome && savedOnly) "is-current" else ""}" data-action="saved-only" aria-label="${if (savedOnly) "បង្ហាញសញ្ញាទាំងអស់" else "បង្ហាញសញ្ញាដែលបានរក្សាទុក"}" aria-pressed="$savedOnly" title="សញ្ញាដែលបានរក្សាទុក">${icon("bookmark")}</button><button type="button" class="quick-action ${if (settingsSelected) "is-settings" else ""}" data-action="nav-menu" aria-label="${if (settingsSelected) "ការកំណត់" else "បើកម៉ឺនុយ"}" aria-expanded="${navPanel.isNotEmpty()}" aria-controls="${if (settingsSelected) "quick-settings" else "quick-menu"}" title="${if (settingsSelected) "ការកំណត់" else "ម៉ឺនុយ"}">${icon(if (settingsSelected) "gear" else "menu")}</button></div></nav>"""
}

private fun renderNav() {
    val current = document.getElementById("quick-nav")
    if (current != null) current.outerHTML = navMarkup()
}

private fun storeSaved() {
    try { browser.localStorage.setItem(savedKey, json.stringify(saved.toTypedArray())) } catch (_: Throwable) { }
}

private fun home() {
    setMetadata("សុវត្ថិភាពចរាចរណ៍ | WEI", "សញ្ញាចរាចរណ៍ ២៤៧ សញ្ញា ក្នុង ១៥ ប្រភេទ ជាភាសាខ្មែរ។", "/")
    val categories = buildString {
        append("<button class='category-chip selected' type='button' data-action='category' data-category='all' aria-pressed='true'>ទាំងអស់ <span class='number'>${latinNumber(signs.size)}</span></button>")
        categoryLabels.forEach { (group, translation) ->
            val count = signs.count { it.group == group }
            append("<button class='category-chip' type='button' data-action='category' data-category='${esc(group)}' aria-pressed='false' title='${esc(group)}'>${esc(translation)} <span class='number'>${latinNumber(count)}</span></button>")
        }
    }
    document.getElementById("app").innerHTML = """
        <main>
          <header class="topbar"><a href="/" class="wordmark" lang="en" aria-label="WEI ទំព័រដើម">WEI<span class="brand-dot">.</span></a></header>
          <section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow" lang="en">WEI</p><h1 id="hero-title">សុវត្ថិភាពចរាចរណ៍ <span class="number">${latinNumber(signs.size)}</span></h1><div class="hero-facts" aria-label="ទិន្នន័យសង្ខេប"><span><strong class="number">${latinNumber(signs.size)}</strong> សញ្ញា</span><span><strong class="number">${latinNumber(categoryLabels.size)}</strong> ប្រភេទ</span></div></div></section>
          <section class="catalog" id="catalog" aria-labelledby="catalog-title">
            <div class="catalog-controls"><div class="search-field">${icon("search")}<input type="search" id="sign-search" value="${esc(query)}" placeholder="ស្វែងរកសញ្ញា ឬលេខកូដ" aria-label="ស្វែងរកសញ្ញាចរាចរណ៍"></div><div class="control-actions"><span class="result-count"></span></div></div>
            <div class="category-list" role="group" aria-label="ចម្រោះតាមប្រភេទសញ្ញា">$categories</div>
            <div class="section-heading"><h2 id="catalog-title">បណ្ណាល័យសញ្ញា <span class="number" id="catalog-count"></span></h2></div>
            <div id="catalog-results"></div>
          </section>
        </main>
    """.trimIndent() + navMarkup()
    renderCatalog()
}

private fun renderCatalog() {
    val needle = query.trim().lowercase()
    val filtered = signs.filter { sign ->
        (category == "all" || sign.group == category) && (!savedOnly || sign.code in saved) &&
            (needle.isEmpty() || listOf(sign.code, sign.nameKm, sign.nameEn, sign.group).any { it.lowercase().contains(needle) })
    }
    val totalPages = maxOf(1, (filtered.size + pageSize - 1) / pageSize)
    page = page.coerceIn(1, totalPages)
    document.querySelector(".result-count").innerHTML = "<span class='number'>${latinNumber(filtered.size)}</span> សញ្ញា"
    document.getElementById("catalog-count").textContent = latinNumber(filtered.size)
    val chips = document.querySelectorAll(".category-chip")
    for (i in 0 until (chips.length as Int)) {
        val chip = chips.item(i)
        val selected = chip.getAttribute("data-category") == category
        chip.classList.toggle("selected", selected)
        chip.setAttribute("aria-pressed", selected.toString())
    }
    renderNav()
    val html = if (filtered.isEmpty()) {
        "<div class='empty-state'>${icon("car")}<p>មិនមានសញ្ញាត្រូវនឹងការស្វែងរកនេះទេ។</p><button type='button' data-action='reset'>បង្ហាញទាំងអស់</button></div>"
    } else buildString {
        append("<div class='sign-grid'>")
        filtered.drop((page - 1) * pageSize).take(pageSize).forEach { sign ->
            val isSaved = sign.code in saved
            append("""<article class="sign-card"><a class="sign-card-main" href="${sign.href}" aria-label="${esc(sign.nameKm)} ${esc(sign.nameEn)}"><span class="sign-visual"><img src="${esc(sign.imageUrl())}" alt="${esc(sign.nameKm)}" loading="lazy" decoding="async" draggable="false" width="152" height="152"></span><span class="sign-content"><span class="sign-code">${esc(sign.code)}</span><strong>${esc(sign.nameKm)}</strong><small lang="en">${esc(sign.nameEn)}</small></span></a><div class="card-bottom"><span>${esc(label(sign.group))}</span><hang-bookmark class="save-button ${if (isSaved) "is-saved" else ""}" data-code="${esc(sign.code)}" data-name="${esc(sign.nameKm)}" ${if (isSaved) "checked" else ""} title="${if (isSaved) "ដកចេញ" else "រក្សាទុក"}"></hang-bookmark></div></article>""")
        }
        append("</div>")
        if (totalPages > 1) {
            append("<nav class='pagination' aria-label='ទំព័រ'>")
            append(pageButton(page - 1, icon("left"), "ទំព័រមុន", page == 1))
            val numbers = if (totalPages <= 7) (1..totalPages).toList() else listOf(1, page - 1, page, page + 1, totalPages).filter { it in 1..totalPages }.distinct().sorted()
            numbers.forEach { append(pageButton(it, it.toString(), it.toString(), false, it == page)) }
            append(pageButton(page + 1, icon("right"), "ទំព័របន្ទាប់", page == totalPages))
            append("<div class='pagination-meta number'>$page / $totalPages</div></nav>")
        }
    }
    document.getElementById("catalog-results").innerHTML = html
}

private fun pageButton(value: Int, text: String, label: String, disabled: Boolean, current: Boolean = false): String =
    "<button class='pagination-button ${if (current) "is-current" else ""}' type='button' data-action='page' data-page='$value' aria-label='$label' ${if (current) "aria-current='page'" else ""} ${if (disabled) "disabled" else ""}>$text</button>"

private fun detail(sign: Sign) {
    setMetadata("${sign.nameKm} (${sign.code}) | WEI", sign.descriptionKm, sign.href)
    val cast = sign.raw.cast
    val instructor = cast.instructor
    val children = (listOf(str(cast.child.name)) + rawArray(cast.supporting_children).map { str(it.name) }).joinToString(", ")
    val animals = rawArray(cast.animals).map { str(it.name) }.joinToString(", ")
    val position = signs.indexOf(sign)
    val previous = signs.getOrNull(position - 1)
    val next = signs.getOrNull(position + 1)
    val lines = rawArray(sign.raw.synchronized_dialogue_script.lines)
    val rawJson = str(json.stringify(sign.raw, null, 2))
    val prompt = str(sign.raw.master_video_prompt)
    val image = sign.imageUrl()
    val structured = """{"@context":"https://schema.org","@type":"DefinedTerm","name":${json.stringify(sign.nameKm)},"alternateName":${json.stringify(sign.nameEn)},"description":${json.stringify(sign.descriptionKm)},"identifier":${json.stringify(sign.code)},"image":${json.stringify(image)},"url":${json.stringify(siteUrl + sign.href)},"inDefinedTermSet":"$siteUrl/"}""".replace("<", "\\u003c")
    document.getElementById("app").innerHTML = """
        <main class="detail-page"><script type="application/ld+json">$structured</script>
          <header class="detail-header"><a href="/" class="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម" title="ត្រឡប់ទៅទំព័រដើម">${icon("left")}</a><a href="/" class="wordmark" lang="en" aria-label="WEI ទំព័រដើម">WEI<span class="brand-dot">.</span></a><hang-bookmark class="save-button detail-save ${if (sign.code in saved) "is-saved" else ""}" data-code="${esc(sign.code)}" data-name="${esc(sign.nameKm)}" ${if (sign.code in saved) "checked" else ""} title="រក្សាទុក"></hang-bookmark><button class="action-button" type="button" data-action="copy" data-copy="json" aria-label="ចម្លង JSON" title="ចម្លង JSON">${icon("copy")}<span>ចម្លង <span lang="en">JSON</span></span></button></header>
          <nav class="breadcrumb" aria-label="ទីតាំងទំព័រ"><a href="/">ទំព័រដើម</a><span>/</span><span>${esc(label(sign.group))}</span><span>/</span><span class="machine-text">${esc(sign.code)}</span></nav>
          <div class="detail-layout"><div class="detail-visual"><img src="${esc(image)}" alt="${esc(sign.nameKm)}" draggable="false" width="300" height="300"><span class="visual-code">${esc(sign.code)}</span></div>
            <div class="detail-intro"><p class="eyebrow">${esc(label(sign.group))} / <span class="number">${latinNumber(sign.index)}</span></p><h1>${esc(sign.nameKm)}</h1><p lang="en" class="detail-en">${esc(sign.nameEn)}</p><div class="detail-description"><p>${esc(sign.descriptionKm)}</p><p lang="en" class="english-description">${esc(sign.descriptionEn)}</p></div>
              <div class="detail-actions"><button class="action-button" type="button" data-action="copy" data-copy="description" aria-label="ចម្លងអត្ថន័យ" title="ចម្លងអត្ថន័យ">${icon("copy")}<span>ចម្លងអត្ថន័យ</span></button><button class="action-button" type="button" data-action="copy" data-copy="prompt" aria-label="ចម្លង Prompt" title="ចម្លង Prompt">${icon("copy")}<span>ចម្លង <span lang="en">Prompt</span></span></button><button class="action-button" type="button" data-action="download" aria-label="ទាញយករូបភាព PNG" title="ទាញយករូបភាព PNG">${icon("download")}<span>ទាញយក <span lang="en">PNG</span></span></button></div></div>
          </div>
          <section class="detail-extra" aria-labelledby="resources-title"><div class="section-heading"><h2 id="resources-title">ទិន្នន័យ</h2></div><div class="resource-grid"><div class="resource-card"><h3>លេខកូដ</h3><dl><dt>រូបភាព</dt><dd class="code-display">${esc(sign.imageFile)}</dd><dt>សំឡេងអង់គ្លេស</dt><dd class="code-display">${esc(str(sign.meta.media.audio_en_code))}</dd><dt>សំឡេងខ្មែរ</dt><dd class="code-display">${esc(str(sign.meta.media.audio_km_code))}</dd></dl></div>
            <div class="resource-card"><h3>ព័ត៌មានផលិតកម្ម</h3><dl>${if (instructor != null) "<dt>អ្នកណែនាំ</dt><dd>${esc(str(instructor.name))}</dd>" else ""}<dt>តួអង្គកុមារ</dt><dd lang="en">${esc(children)}</dd>${if (animals.isNotEmpty()) "<dt>តួអង្គសត្វ</dt><dd lang='en'>${esc(animals)}</dd>" else ""}<dt>ទីកន្លែង</dt><dd lang="en">${esc(str(sign.raw.environment.name))}</dd></dl></div></div>
            <details class="data-disclosure"><summary><span lang="en">Prompt</span><span aria-hidden="true">⌄</span></summary><div class="disclosure-content"><pre class="code-block">${highlightPrompt(prompt)}</pre><ol>${lines.map { line -> "<li><strong class='number'>${esc(str(line.timecode))}</strong> <span lang='en' class='speaker-name'>${esc(str(line.speaker))}</span><p lang='en' class='prompt-text'>${esc(str(line.dialogue))}</p><small lang='en'>${esc(str(line.action))}</small></li>" }.joinToString("")}</ol></div></details>
            <details class="data-disclosure"><summary><span lang="en">JSON</span><span aria-hidden="true">⌄</span></summary><pre class="raw-json">${highlightJson(rawJson)}</pre></details>
          </section><nav class="sign-pager" aria-label="សញ្ញាជិតខាង">${if (previous != null) "<a href='${previous.href}'>← <span>${esc(previous.nameKm)}</span></a>" else "<span></span>"}${if (next != null) "<a href='${next.href}'><span>${esc(next.nameKm)}</span> →</a>" else "<span></span>"}</nav>
        </main>
    """.trimIndent() + navMarkup()
}

private fun privacy() {
    setMetadata("គោលការណ៍ឯកជនភាព | WEI", "ព័ត៌មានអំពីការប្រើប្រាស់ទិន្នន័យនៅលើគេហទំព័រ WEI Road Safety។", "/privacy/")
    document.getElementById("app").innerHTML = """
        <main class="document-page"><header class="detail-header"><a href="/" class="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម" title="ត្រឡប់ទៅទំព័រដើម">${icon("left")}</a><a href="/" class="wordmark" lang="en" aria-label="WEI ទំព័រដើម">WEI<span class="brand-dot">.</span></a></header><article class="document-card"><p lang="en" class="eyebrow">WEI / PRIVACY</p><h1>គោលការណ៍ឯកជនភាព</h1><p>គេហទំព័រនេះបង្ហាញព័ត៌មានសញ្ញាចរាចរណ៍ និងមិនតម្រូវឱ្យបង្កើតគណនីឡើយ។</p><h2>ទិន្នន័យនៅលើឧបករណ៍</h2><p>សញ្ញាដែលអ្នករក្សាទុក និងការកំណត់ការបង្ហាញ ត្រូវបានកត់ត្រាក្នុង localStorage របស់កម្មវិធីរុករក និងមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។</p><h2>ការវាស់វែង</h2><p>គេហទំព័រនេះមិនប្រើ cookie សម្រាប់តាមដាន ឬឧបករណ៍វិភាគភ្ញៀវទេ។</p><p class="privacy-updated">2026-12-29</p></article></main>
    """.trimIndent() + navMarkup()
}

private fun verifiedHuman(event: dynamic): Boolean {
    val userAgent = str(navigator.userAgent).lowercase()
    val bot = listOf("bot", "crawler", "spider", "scraper", "curl", "wget", "python", "scrapy", "headless", "phantom", "slimer", "puppeteer", "playwright", "httpclient", "axios", "node-fetch").any { userAgent.contains(it) }
    return event.isTrusted == true && navigator.webdriver != true && !bot
}

private fun copy(value: String, button: dynamic) {
    navigator.clipboard.writeText(value).then({ _: dynamic ->
        val old = button.innerHTML
        button.innerHTML = "${icon("check")}<span>បានចម្លង</span>"
        browser.setTimeout({ button.innerHTML = old }, 2000)
    }, { _: dynamic -> })
}

private fun download(sign: Sign, button: dynamic) {
    button.disabled = true
    val pngUrl = sign.imageUrl().replace(Regex("\\.(svg|png|jpe?g|webp)$", RegexOption.IGNORE_CASE), ".png")
    browser.fetch(pngUrl).then({ response: dynamic ->
        if (!response.ok) throw RuntimeException("Image unavailable")
        response.blob()
    }).then({ blob: dynamic ->
        val url = js("URL").createObjectURL(blob)
        val link = document.createElement("a")
        link.href = url
        link.download = "${sign.code}.png"
        document.body.appendChild(link)
        link.click()
        link.remove()
        browser.setTimeout({ js("URL").revokeObjectURL(url) }, 4000)
        button.disabled = false
    }, { _: dynamic -> button.disabled = false })
}

private fun bindEvents() {
    val root = document.getElementById("app")
    root.addEventListener("change", { event: dynamic ->
        val control = event.target
        if (control.matches("hang-bookmark[data-code]")) {
            val code = str(control.getAttribute("data-code"))
            if (event.detail == true) saved.add(code) else saved.remove(code)
            storeSaved()
        }
    })
    root.addEventListener("settled", { event: dynamic ->
        if (savedOnly && event.target.matches("hang-bookmark[data-code]") && str(browser.location.pathname) == "/") renderCatalog()
    })
    document.addEventListener("keydown", { event: dynamic ->
        if (event.key == "Escape" && navPanel.isNotEmpty()) {
            navPanel = ""
            renderNav()
        }
    })
    document.addEventListener("click", { event: dynamic ->
        if (navPanel.isNotEmpty() && event.target.closest("#quick-nav") == null) {
            navPanel = ""
            renderNav()
        }
    })
    root.addEventListener("input", { event: dynamic ->
        if (event.target.id == "sign-search") {
            query = str(event.target.value)
            page = 1
            renderCatalog()
        }
    })
    root.addEventListener("click", { event: dynamic ->
        val button = event.target.closest("[data-action]") ?: return@addEventListener
        if (button.closest("#quick-nav") != null) event.stopPropagation()
        when (str(button.getAttribute("data-action"))) {
            "category" -> { category = str(button.getAttribute("data-category")); page = 1; renderCatalog() }
            "saved-only" -> {
                if (str(browser.location.pathname) != "/") {
                    browser.location.href = "/?saved=1"
                    return@addEventListener
                }
                savedOnly = !savedOnly
                browser.history.replaceState(null, "", if (savedOnly) "/?saved=1" else "/")
                page = 1
                renderCatalog()
            }
            "nav-menu" -> {
                val target = if (settingsSelected) "settings" else "menu"
                navPanel = if (navPanel == target) "" else target
                renderNav()
            }
            "nav-settings" -> { settingsSelected = true; navPanel = "settings"; renderNav() }
            "nav-back" -> { settingsSelected = false; navPanel = "menu"; renderNav() }
            "toggle-english" -> {
                showEnglishNames = !showEnglishNames
                try { browser.localStorage.setItem("wei-show-english-names", showEnglishNames.toString()) } catch (_: Throwable) { }
                applySettings(); renderNav()
            }
            "toggle-motion" -> {
                reduceMotion = !reduceMotion
                try { browser.localStorage.setItem("wei-reduce-motion", reduceMotion.toString()) } catch (_: Throwable) { }
                applySettings(); renderNav()
            }
            "page" -> {
                page = str(button.getAttribute("data-page")).toInt()
                renderCatalog()
                document.getElementById("catalog").scrollIntoView(js("({behavior:'smooth',block:'start'})"))
            }
            "reset" -> {
                query = ""; category = "all"; savedOnly = false; page = 1
                document.getElementById("sign-search").value = ""
                renderCatalog()
            }
            "copy", "download" -> {
                if (!verifiedHuman(event)) return@addEventListener
                val code = str(browser.location.pathname).split('/').getOrNull(2) ?: return@addEventListener
                val sign = signs.find { it.code.equals(code, ignoreCase = true) } ?: return@addEventListener
                if (str(button.getAttribute("data-action")) == "download") download(sign, button) else {
                    val value = when (str(button.getAttribute("data-copy"))) {
                        "json" -> str(json.stringify(sign.raw, null, 2))
                        "prompt" -> str(sign.raw.master_video_prompt)
                        else -> sign.descriptionKm
                    }
                    copy(value, button)
                }
            }
        }
    })
}

fun main() {
    loadSaved()
    loadSettings()
    savedOnly = str(browser.location.search).contains("saved=1")
    val root = document.getElementById("app")
    root.innerHTML = "<main class='document-page'><p>កំពុងផ្ទុកទិន្នន័យ...</p></main>"
    browser.fetch("/road-signs.json").then({ response: dynamic -> response.json() }).then({ data: dynamic ->
        signs = rawArray(data).map { Sign(it) }
        browser.fetch("/sign-image-versions.json").then({ response: dynamic -> response.json() }).then({ versions: dynamic ->
            imageVersions = versions
            bindEvents()
            val path = str(browser.location.pathname)
            when {
                path == "/" -> home()
                path.trimEnd('/') == "/privacy" -> privacy()
                path.startsWith("/signs/") -> {
                    val code = path.trimEnd('/').substringAfterLast('/')
                    val sign = signs.find { it.code.equals(code, ignoreCase = true) }
                    if (sign != null) detail(sign) else root.innerHTML = "<main class='document-page'><div class='document-card'><h1>រកមិនឃើញសញ្ញា</h1><a href='/'>ទំព័រដើម</a></div></main>"
                }
                else -> root.innerHTML = "<main class='document-page'><div class='document-card'><h1>រកមិនឃើញទំព័រ</h1><a href='/'>ទំព័រដើម</a></div></main>"
            }
        })
    }, { _: dynamic -> root.innerHTML = "<main class='document-page'><p>មិនអាចផ្ទុកទិន្នន័យបានទេ។</p></main>" })
}
