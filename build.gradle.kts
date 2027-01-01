import groovy.json.JsonOutput
import groovy.json.JsonSlurper

plugins {
    kotlin("multiplatform") version "2.5.0"
}

repositories {
    mavenCentral()
}

kotlin {
    js {
        browser()
        binaries.executable()
    }
}

val siteUrl = "https://weikwd.pages.dev"
val siteOutput = layout.projectDirectory.dir("out")

tasks.register("assembleSite") {
    dependsOn("jsBrowserProductionWebpack")
    inputs.files(file("data/road-signs.json"), file("data/sign-image-versions.json"))
    inputs.file(layout.buildDirectory.file("kotlin-webpack/js/productionExecutable/weikwd-road-safety.js"))
    inputs.file(file("src/jsMain/resources/index.html"))
    inputs.dir(file("public"))
    inputs.files(file("web/globals.css"), file("web/fonts.css"), file("web/icon.svg"))
    outputs.dir(siteOutput)

    doLast {
        val output = siteOutput.asFile
        require(output.canonicalFile.parentFile == projectDir.canonicalFile)
        delete(output)
        output.mkdirs()
        copy {
            from("src/jsMain/resources")
            from(layout.buildDirectory.dir("kotlin-webpack/js/productionExecutable")) {
                include("weikwd-road-safety.js")
            }
            into(output)
        }
        copy {
            from("public")
            into(output)
            exclude("road-signs.json")
        }
        copy {
            from("web/globals.css", "web/fonts.css", "web/icon.svg")
            into(output)
        }
        file("data/road-signs.json").copyTo(output.resolve("road-signs.json"), overwrite = true)
        file("data/sign-image-versions.json").copyTo(output.resolve("sign-image-versions.json"), overwrite = true)

        @Suppress("UNCHECKED_CAST")
        val signs = JsonSlurper().parse(file("data/road-signs.json")) as List<Map<String, Any?>>
        @Suppress("UNCHECKED_CAST")
        val imageVersions = JsonSlurper().parse(file("data/sign-image-versions.json")) as Map<String, Number>
        val template = output.resolve("index.html").readText()
        fun escape(value: String) = value.replace("&", "&amp;").replace("\"", "&quot;")
            .replace("'", "&#39;").replace("<", "&lt;").replace(">", "&gt;")
        @Suppress("UNCHECKED_CAST")
        fun metadata(sign: Map<String, Any?>) = sign["sign_metadata"] as Map<String, Any?>
        fun imageUrl(meta: Map<String, Any?>): String {
            @Suppress("UNCHECKED_CAST")
            val media = meta["media"] as Map<String, Any?>
            val fileName = media["primary_image_code"] as String
            return "https://res.cloudinary.com/dpgivqzrl/image/upload/v${imageVersions[fileName]}/$fileName"
        }
        val home = buildString {
            append("<main><header class='topbar'><a href='/' class='wordmark'>WEI<span class='brand-dot'>.</span></a></header>")
            append("<section class='hero'><div class='hero-copy'><p class='eyebrow'>WEI</p><h1>សុវត្ថិភាពចរាចរណ៍ <span>២៤៧</span></h1><div class='hero-facts'><span><strong>២៤៧</strong> សញ្ញា</span><span><strong>១៥</strong> ប្រភេទ</span></div></div></section>")
            append("<section class='catalog'><div class='section-heading'><h2>បណ្ណាល័យសញ្ញា</h2></div><div class='sign-grid'>")
            signs.forEach { sign ->
                val meta = metadata(sign)
                val code = meta["topic_code"] as String
                val title = meta["name_km"] as String
                val english = meta["name_en"] as String
                append("<article class='sign-card'><a class='sign-card-main' href='/signs/${code.lowercase()}/'><span class='sign-visual'><img src='${escape(imageUrl(meta))}' alt='${escape(title)}' loading='lazy' width='152' height='152'></span><span class='sign-content'><span class='sign-code'>${escape(code)}</span><strong>${escape(title)}</strong><small>${escape(english)}</small></span></a></article>")
            }
            append("</div></section></main>")
        }
        output.resolve("index.html").writeText(template.replace("<div id=\"app\"></div>", "<div id=\"app\">$home</div>"))
        val links = mutableListOf("/", "/privacy/")
        for (sign in signs) {
            val metadata = metadata(sign)
            val code = metadata["topic_code"] as String
            val path = "/signs/${code.lowercase()}/"
            val title = metadata["name_km"] as String
            val description = metadata["description_km"] as String
            val english = metadata["name_en"] as String
            val englishDescription = metadata["description_en"] as String
            val image = imageUrl(metadata)
            val prompt = sign["master_video_prompt"] as String
            val jsonText = JsonOutput.prettyPrint(JsonOutput.toJson(sign))
            links.add(path)
            val body = """<main class="detail-page"><header class="detail-header"><a href="/" class="icon-button" aria-label="ត្រឡប់ទៅទំព័រដើម">←</a><a href="/" class="wordmark">WEI<span class="brand-dot">.</span></a></header><nav class="breadcrumb"><a href="/">ទំព័រដើម</a><span>/</span><span>${escape(code)}</span></nav><div class="detail-layout"><div class="detail-visual"><img src="${escape(image)}" alt="${escape(title)}" width="300" height="300"><span class="visual-code">${escape(code)}</span></div><div class="detail-intro"><p class="eyebrow">${escape(metadata["sub_group"] as String)}</p><h1>${escape(title)}</h1><p class="detail-en">${escape(english)}</p><div class="detail-description"><p>${escape(description)}</p><p lang="en" class="english-description">${escape(englishDescription)}</p></div></div></div><section class="detail-extra"><details class="data-disclosure"><summary>Prompt</summary><pre class="code-block">${escape(prompt)}</pre></details><details class="data-disclosure"><summary>JSON</summary><pre class="raw-json">${escape(jsonText)}</pre></details></section></main>"""
            val structuredData = JsonOutput.toJson(mapOf("@context" to "https://schema.org", "@type" to "DefinedTerm", "name" to title, "alternateName" to english, "description" to description, "identifier" to code, "image" to image, "url" to "$siteUrl$path", "inDefinedTermSet" to "$siteUrl/"))
            val page = template
                .replace("<title>សុវត្ថិភាពចរាចរណ៍ | WEI</title>", "<title>${escape(title)} ($code) | WEI</title>")
                .replace("<meta name=\"description\" content=\"សញ្ញាចរាចរណ៍ ២៤៧ សញ្ញា ក្នុង ១៥ ប្រភេទ ជាភាសាខ្មែរ។\">",
                    "<meta name=\"description\" content=\"${escape(description)}\">")
                .replace("<meta property=\"og:title\" content=\"សុវត្ថិភាពចរាចរណ៍ | WEI\">", "<meta property=\"og:title\" content=\"${escape(title)}\">")
                .replace("<meta property=\"og:description\" content=\"សញ្ញាចរាចរណ៍ ២៤៧ សញ្ញា ក្នុង ១៥ ប្រភេទ ជាភាសាខ្មែរ។\">", "<meta property=\"og:description\" content=\"${escape(description)}\"><meta property=\"og:image\" content=\"${escape(image)}\">")
                .replace("<link rel=\"canonical\" href=\"$siteUrl/\">", "<link rel=\"canonical\" href=\"$siteUrl$path\">")
                .replace("<div id=\"app\"></div>", "<div id=\"app\">$body<script type=\"application/ld+json\">${structuredData.replace("<", "\\u003c")}</script></div>")
            output.resolve("signs/${code.lowercase()}/index.html").apply { parentFile.mkdirs(); writeText(page) }
        }
        output.resolve("privacy/index.html").apply {
            parentFile.mkdirs()
            writeText(template.replace("<title>សុវត្ថិភាពចរាចរណ៍ | WEI</title>", "<title>គោលការណ៍ឯកជនភាព | WEI</title>")
                .replace("<link rel=\"canonical\" href=\"$siteUrl/\">", "<link rel=\"canonical\" href=\"$siteUrl/privacy/\">")
                .replace("<div id=\"app\"></div>", "<div id=\"app\"><main class=\"document-page\"><article class=\"document-card\"><h1>គោលការណ៍ឯកជនភាព</h1><p>គេហទំព័រនេះបង្ហាញព័ត៌មានសញ្ញាចរាចរណ៍ និងមិនតម្រូវឱ្យបង្កើតគណនីឡើយ។</p><h2>ទិន្នន័យនៅលើឧបករណ៍</h2><p>សញ្ញាដែលអ្នករក្សាទុកត្រូវបានកត់ត្រាក្នុង localStorage របស់កម្មវិធីរុករក និងមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។</p><h2>ការវាស់វែង</h2><p>គេហទំព័រនេះមិនប្រើ cookie សម្រាប់តាមដាន ឬឧបករណ៍វិភាគភ្ញៀវទេ។</p></article></main></div>"))
        }
        output.resolve("sitemap.xml").writeText(buildString {
            append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n")
            links.forEach { append("<url><loc>$siteUrl$it</loc></url>\n") }
            append("</urlset>\n")
        })
        output.resolve("robots.txt").writeText("""User-agent: GPTBot
User-agent: ChatGPT-User
User-agent: OAI-SearchBot
User-agent: ClaudeBot
User-agent: Claude-Web
User-agent: anthropic-ai
User-agent: CCBot
User-agent: Bytespider
User-agent: Google-Extended
User-agent: PerplexityBot
User-agent: Amazonbot
User-agent: Meta-ExternalAgent
User-agent: Scrapy
Disallow: /

User-agent: *
Allow: /
Disallow: /road-signs.json
Sitemap: $siteUrl/sitemap.xml
""")
    }
}
