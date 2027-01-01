@file:Suppress("UnsafeCastFromDynamic")

private val browser = js("window")
private val document = js("document")
private val json = js("JSON")
private val navigator = js("navigator")
private const val savedKey = "kwd-saved-signs"
private const val pageSize = 24
private const val siteUrl = "https://weikwd.pages.dev"
private val khmerDigits = "០១២៣៤៥៦៧៨៩"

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

private fun esc(value: String): String = value.replace("&", "&amp;").replace("<", "&lt;")
    .replace(">", "&gt;").replace("\"", "&quot;").replace("'", "&#39;")

private fun km(value: Int): String = value.toString().map { if (it in '0'..'9') khmerDigits[it - '0'] else it }.joinToString("")
private fun label(group: String): String = categoryLabels[group] ?: group
private fun str(value: dynamic): String = value as String
private fun rawArray(value: dynamic): Array<dynamic> = value.unsafeCast<Array<dynamic>>()
private fun icon(name: String): String {
    val paths = when (name) {
        "bookmark" -> "<path d='M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z'/>"
        "search" -> "<circle cx='10.8' cy='10.8' r='6.8'/><path d='m16 16 5 5'/>"
        "left" -> "<path d='m14.5 5-7 7 7 7M8 12h13'/>"
        "right" -> "<path d='m9.5 5 7 7-7 7M16 12H3'/>"
        "copy" -> "<rect x='8' y='8' width='12' height='12' rx='2'/><path d='M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3'/>"
        "check" -> "<path d='m4 12 5 5L20 6'/>"
        "download" -> "<path d='M12 3v12m-4-4 4 4 4-4M4 17v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3'/>"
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

private fun storeSaved() {
    try { browser.localStorage.setItem(savedKey, json.stringify(saved.toTypedArray())) } catch (_: Throwable) { }
}

private fun home() {
    setMetadata("សុវត្ថិភាពចរាចរណ៍ | WEI", "សញ្ញាចរាចរណ៍ ២៤៧ សញ្ញា ក្នុង ១៥ ប្រភេទ ជាភាសាខ្មែរ។", "/")
    val categories = buildString {
        append("<button class='category-chip selected' type='button' data-action='category' data-category='all' aria-pressed='true'>ទាំងអស់ <span>${km(signs.size)}</span></button>")
        categoryLabels.forEach { (group, translation) ->
            val count = signs.count { it.group == group }
            append("<button class='category-chip' type='button' data-action='category' data-category='${esc(group)}' aria-pressed='false' title='${esc(group)}'>${esc(translation)} <span>${km(count)}</span></button>")
        }
    }
    document.getElementById("app").innerHTML = """
        <main>
          <header class="topbar"><a href="/" class="wordmark" aria-label="WEI ទំព័រដើម">WEI<span class="brand-dot">.</span></a>
            <nav class="top-actions" aria-label="មុខងារសំខាន់"><button class="icon-button" type="button" data-action="saved-only" aria-label="បង្ហាញសញ្ញាដែលបានរក្សាទុក" aria-pressed="false" title="សញ្ញាដែលបានរក្សាទុក">${icon("bookmark")}</button></nav>
          </header>
          <section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow">WEI</p><h1 id="hero-title">សុវត្ថិភាពចរាចរណ៍ <span>${km(signs.size)}</span></h1><div class="hero-facts" aria-label="ទិន្នន័យសង្ខេប"><span><strong>${km(signs.size)}</strong> សញ្ញា</span><span><strong>${km(categoryLabels.size)}</strong> ប្រភេទ</span></div></div></section>
          <section class="catalog" id="catalog" aria-labelledby="catalog-title">
            <div class="catalog-controls"><div class="search-field">${icon("search")}<input type="search" id="sign-search" value="${esc(query)}" placeholder="ស្វែងរកសញ្ញា ឬលេខកូដ" aria-label="ស្វែងរកសញ្ញាចរាចរណ៍"></div><div class="control-actions"><span class="result-count"></span></div></div>
            <div class="category-list" role="group" aria-label="ចម្រោះតាមប្រភេទសញ្ញា">$categories</div>
            <div class="section-heading"><h2 id="catalog-title">បណ្ណាល័យសញ្ញា <span id="catalog-count"></span></h2></div>
            <div id="catalog-results"></div>
          </section>
        </main>
    """.trimIndent()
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
    document.querySelector(".result-count").textContent = "${km(filtered.size)} សញ្ញា"
    document.getElementById("catalog-count").textContent = km(filtered.size)
    val chips = document.querySelectorAll(".category-chip")
    for (i in 0 until (chips.length as Int)) {
        val chip = chips.item(i)
        val selected = chip.getAttribute("data-category") == category
        chip.classList.toggle("selected", selected)
        chip.setAttribute("aria-pressed", selected.toString())
    }
    val savedButton = document.querySelector("[data-action='saved-only']")
    savedButton.classList.toggle("is-active", savedOnly)
    savedButton.setAttribute("aria-pressed", savedOnly.toString())
    savedButton.setAttribute("aria-label", if (savedOnly) "បង្ហាញសញ្ញាទាំងអស់" else "បង្ហាញសញ្ញាដែលបានរក្សាទុក")
    val html = if (filtered.isEmpty()) {
        "<div class='empty-state'>${icon("car")}<p>មិនមានសញ្ញាត្រូវនឹងការស្វែងរកនេះទេ។</p><button type='button' data-action='reset'>បង្ហាញទាំងអស់</button></div>"
    } else buildString {
        append("<div class='sign-grid'>")
        filtered.drop((page - 1) * pageSize).take(pageSize).forEach { sign ->
            val isSaved = sign.code in saved
            append("""<article class="sign-card"><a class="sign-card-main" href="${sign.href}" aria-label="${esc(sign.nameKm)} ${esc(sign.nameEn)}"><span class="sign-visual"><img src="${esc(sign.imageUrl())}" alt="${esc(sign.nameKm)}" loading="lazy" decoding="async" draggable="false" width="152" height="152"></span><span class="sign-content"><span class="sign-code">${esc(sign.code)}</span><strong>${esc(sign.nameKm)}</strong><small>${esc(sign.nameEn)}</small></span></a><div class="card-bottom"><span>${esc(label(sign.group))}</span><button class="save-button ${if (isSaved) "is-saved" else ""}" type="button" data-action="save" data-code="${esc(sign.code)}" aria-label="${if (isSaved) "ដក ${esc(sign.nameKm)} ចេញពីបញ្ជីរក្សាទុក" else "រក្សាទុក ${esc(sign.nameKm)}"}" aria-pressed="$isSaved" title="${if (isSaved) "ដកចេញ" else "រក្សាទុក"}">${icon("bookmark")}</button></div></article>""")
        }
        append("</div>")
        if (totalPages > 1) {
            append("<nav class='pagination' aria-label='ទំព័រ'>")
            append(pageButton(page - 1, icon("left"), "ទំព័រមុន", page == 1))
            val numbers = if (totalPages <= 7) (1..totalPages).toList() else listOf(1, page - 1, page, page + 1, totalPages).filter { it in 1..totalPages }.distinct().sorted()
            numbers.forEach { append(pageButton(it, it.toString(), it.toString(), false, it == page)) }
            append(pageButton(page + 1, icon("right"), "ទំព័របន្ទាប់", page == totalPages))
            append("<div class='pagination-meta'>$page / $totalPages</div></nav>")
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
          <header class="detail-header"><a href="/" class="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម" title="ត្រឡប់ទៅទំព័រដើម">${icon("left")}</a><a href="/" class="wordmark" aria-label="WEI ទំព័រដើម">WEI<span class="brand-dot">.</span></a><button class="action-button" type="button" data-action="copy" data-copy="json" aria-label="ចម្លង JSON" title="ចម្លង JSON">${icon("copy")}<span>ចម្លង JSON</span></button></header>
          <nav class="breadcrumb" aria-label="ទីតាំងទំព័រ"><a href="/">ទំព័រដើម</a><span>/</span><span>${esc(label(sign.group))}</span><span>/</span><span class="khmer-number">${esc(sign.code)}</span></nav>
          <div class="detail-layout"><div class="detail-visual"><img src="${esc(image)}" alt="${esc(sign.nameKm)}" draggable="false" width="300" height="300"><span class="visual-code">${esc(sign.code)}</span></div>
            <div class="detail-intro"><p class="eyebrow">${esc(label(sign.group))} / <span class="khmer-number">${km(sign.index)}</span></p><h1>${esc(sign.nameKm)}</h1><p class="detail-en">${esc(sign.nameEn)}</p><div class="detail-description"><p>${esc(sign.descriptionKm)}</p><p lang="en" class="english-description">${esc(sign.descriptionEn)}</p></div>
              <div class="detail-actions"><button class="action-button" type="button" data-action="copy" data-copy="description" aria-label="ចម្លងអត្ថន័យ" title="ចម្លងអត្ថន័យ">${icon("copy")}<span>ចម្លងអត្ថន័យ</span></button><button class="action-button" type="button" data-action="copy" data-copy="prompt" aria-label="ចម្លង Prompt" title="ចម្លង Prompt">${icon("copy")}<span>ចម្លង Prompt</span></button><button class="action-button" type="button" data-action="download" aria-label="ទាញយករូបភាព PNG" title="ទាញយករូបភាព PNG">${icon("download")}<span>ទាញយក PNG</span></button></div></div>
          </div>
          <section class="detail-extra" aria-labelledby="resources-title"><div class="section-heading"><h2 id="resources-title">ទិន្នន័យ</h2></div><div class="resource-grid"><div class="resource-card"><h3>លេខកូដ</h3><dl><dt>រូបភាព</dt><dd class="code-display">${esc(sign.imageFile)}</dd><dt>សំឡេងអង់គ្លេស</dt><dd class="code-display">${esc(str(sign.meta.media.audio_en_code))}</dd><dt>សំឡេងខ្មែរ</dt><dd class="code-display">${esc(str(sign.meta.media.audio_km_code))}</dd></dl></div>
            <div class="resource-card"><h3>ព័ត៌មានផលិតកម្ម</h3><dl>${if (instructor != null) "<dt>អ្នកណែនាំ</dt><dd>${esc(str(instructor.name))}</dd>" else ""}<dt>តួអង្គកុមារ</dt><dd>${esc(children)}</dd>${if (animals.isNotEmpty()) "<dt>តួអង្គសត្វ</dt><dd>${esc(animals)}</dd>" else ""}<dt>ទីកន្លែង</dt><dd>${esc(str(sign.raw.environment.name))}</dd></dl></div></div>
            <details class="data-disclosure"><summary><span>Prompt</span><span aria-hidden="true">⌄</span></summary><div class="disclosure-content"><pre class="code-block">${esc(prompt)}</pre><ol>${lines.map { line -> "<li><strong class='khmer-number'>${esc(str(line.timecode))}</strong> <span class='speaker-name'>${esc(str(line.speaker))}</span><p lang='en' class='prompt-text'>${esc(str(line.dialogue))}</p><small lang='en'>${esc(str(line.action))}</small></li>" }.joinToString("")}</ol></div></details>
            <details class="data-disclosure"><summary><span>JSON</span><span aria-hidden="true">⌄</span></summary><pre class="raw-json">${esc(rawJson)}</pre></details>
          </section><nav class="sign-pager" aria-label="សញ្ញាជិតខាង">${if (previous != null) "<a href='${previous.href}'>← <span>${esc(previous.nameKm)}</span></a>" else "<span></span>"}${if (next != null) "<a href='${next.href}'><span>${esc(next.nameKm)}</span> →</a>" else "<span></span>"}</nav>
        </main>
    """.trimIndent()
}

private fun privacy() {
    setMetadata("គោលការណ៍ឯកជនភាព | WEI", "ព័ត៌មានអំពីការប្រើប្រាស់ទិន្នន័យនៅលើគេហទំព័រ WEI Road Safety។", "/privacy/")
    document.getElementById("app").innerHTML = """
        <main class="document-page"><header class="detail-header"><a href="/" class="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម" title="ត្រឡប់ទៅទំព័រដើម">${icon("left")}</a><a href="/" class="wordmark" aria-label="WEI ទំព័រដើម">WEI<span class="brand-dot">.</span></a></header><article class="document-card"><p class="eyebrow">WEI / PRIVACY</p><h1>គោលការណ៍ឯកជនភាព</h1><p>គេហទំព័រនេះបង្ហាញព័ត៌មានសញ្ញាចរាចរណ៍ និងមិនតម្រូវឱ្យបង្កើតគណនីឡើយ។</p><h2>ទិន្នន័យនៅលើឧបករណ៍</h2><p>សញ្ញាដែលអ្នករក្សាទុកត្រូវបានកត់ត្រាក្នុង localStorage របស់កម្មវិធីរុករក និងមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។</p><h2>ការវាស់វែង</h2><p>គេហទំព័រនេះមិនប្រើ cookie សម្រាប់តាមដាន ឬឧបករណ៍វិភាគភ្ញៀវទេ។</p><p class="privacy-updated">2026-12-29</p></article></main>
    """.trimIndent()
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
    root.addEventListener("input", { event: dynamic ->
        if (event.target.id == "sign-search") {
            query = str(event.target.value)
            page = 1
            renderCatalog()
        }
    })
    root.addEventListener("click", { event: dynamic ->
        val button = event.target.closest("[data-action]") ?: return@addEventListener
        when (str(button.getAttribute("data-action"))) {
            "category" -> { category = str(button.getAttribute("data-category")); page = 1; renderCatalog() }
            "saved-only" -> { savedOnly = !savedOnly; page = 1; renderCatalog() }
            "save" -> {
                val code = str(button.getAttribute("data-code"))
                if (!saved.add(code)) saved.remove(code)
                storeSaved(); renderCatalog()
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
