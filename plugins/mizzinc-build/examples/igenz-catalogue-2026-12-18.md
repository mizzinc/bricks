# Live catalogue — generated 2026-12-18
Blocks, variants and components on staging. Regenerate after every import.

## Block | Columns  `block-columns`  (gutenbricks_block)
**Meta:** `bt_columns_padding` select [section--s, section--none] · `bt_columns_bg` select [bg--primary, bg--primary-semi-light, bg--secondary, bg--light, bg--ultra-light, bg--dark, bg--ultra-dark] · `bt_columns_heading_style` select [bt-heading--accent] · `bt_columns_content_style` select [bt-content--rows, bt-content--bleed] · `bt_columns_media` select [aspect--1-1, aspect--4-3, aspect--3-4, aspect--16-9]
### Variant: Option One (1/1) `bt_columns_one`
- section<section> .bt-columns
  - block .bt-columns__wrap.grid--2.grid--m-1.col-gap--xxl.row-gap--xl.row-gap--m-m
    - block .bt-columns__head
      - heading<h2> .bt-columns__heading [bind:bt_columns_heading]
      - text-basic<p> .bt-columns__lead [bind:bt_columns_lead]
    - block .bt-columns__col
      - gb-inner-blocks .bt-content [INNER-BLOCKS]
### Variant: Option Two (2/3) `bt_columns_two`
- section<section> .bt-columns
  - block .bt-columns__wrap.grid--2-3.grid--m-1.col-gap--xl.row-gap--xl.row-gap--m-m
    - block .bt-columns__head
      - heading<h2> .bt-columns__heading [bind:bt_columns_heading]
      - text-basic<p> .bt-columns__lead [bind:bt_columns_lead]
    - block .bt-columns__col
      - gb-inner-blocks .bt-content [INNER-BLOCKS]
### Variant: Option Three (Stacked Rows) `bt_columns_three`
- section<section> .bt-columns
  - block .bt-columns__wrap.row-gap--xl
    - block .bt-columns__head.grid--2.grid--m-1.col-gap--xxl.row-gap--xl.row-gap--m-m
      - heading<h2> .bt-columns__heading [bind:bt_columns_heading]
      - text-basic<p> .bt-columns__lead [bind:bt_columns_lead]
    - gb-inner-blocks .bt-content.bt-content--stacked [INNER-BLOCKS]
### Variant: Option Four (Media Right) `bt_columns_four`
- section<section> .bt-columns
  - block .bt-columns__wrap.grid--2.grid--m-1.col-gap--xxl.row-gap--xl.row-gap--m-m
    - block .bt-columns__col
      - block .bt-columns__head
…
      - gb-inner-blocks .bt-content [INNER-BLOCKS]
    - block .bt-columns__col
      - image<figure> .bt-columns__media [bind:bt_columns_media]
### Variant: Option Five (Media Left) `bt_columns_five`
- section<section> .bt-columns
  - block .bt-columns__wrap.grid--2.grid--m-1.col-gap--xxl.row-gap--xl.row-gap--m-m
    - block .bt-columns__col
      - block .bt-columns__head
…
      - gb-inner-blocks .bt-content [INNER-BLOCKS]
    - block .bt-columns__col.order--first
      - image<figure> .bt-columns__media [bind:bt_columns_media]
### Variant: Option Six (Media Bleed) `bt_columns_six`
- section<section> .bt-columns.bt-columns--bleed
  - block .bt-columns__wrap.grid--2.grid--m-1.gap--none
    - block .bt-columns__col
      - block .bt-columns__head
…
      - gb-inner-blocks .bt-content [INNER-BLOCKS]
    - block .bt-columns__col
      - image<figure> .bt-columns__media [bind:bt_columns_media]
### Variant: Option Seven (Links) `bt_columns_seven`
- section<section> .bt-columns.row-gap--xl
  - block .bt-columns__wrap.grid--2.grid--m-1.col-gap--xxl.row-gap--xl.row-gap--m-m
    - block .bt-columns__head
      - heading<h2> .bt-columns__heading [bind:bt_columns_heading]
      - text-basic<p> .bt-columns__lead
    - block .bt-columns__col
      - text-basic<p> .bt-columns__lead
      - block .bt-buttons
…
  - gb-inner-blocks .bt-columns__links [INNER-BLOCKS]

## Block | Components  `block-components`  (content)
### Root: section
- section .bg--ultra-light
  - container
    - button
    - button
### Root: section
- section .bg--primary
  - container
    - button
    - button
### Root: section
- section
  - container
    - button
    - button
### Root: section
- section
### Root: block
- block
### Root: button
- button

## Block | Features  `block-features`  (gutenbricks_block)
**Meta:** `bt_features_bg` select [bg--white, bg--ultra-light, bg--dark selection--alt]
### Root: Features
- section .bt-features
  - block .bt-features__wrap
    - block .bt-features__head
      - text-basic<span> .bt-eyebrow [bind:bt_features_eyebrow]
      - heading<h2> .bt-features__heading [bind:bt_features_heading]
      - text-basic<p> .bt-features__lead [bind:bt_features_lead]
    - block<ul> .bt-features__grid.grid--3.grid--l-1.gap--l
      - block<li> .bt-feature-card
…
      - block<li> .bt-feature-card
…
      - block<li> .bt-feature-card
…

## Block | Hero Slider  `block-hero-slider`  (gutenbricks_block)
### Root: Hero
- section .bt-hero
  - block .bt-hero__inner
    - slider-nested .bt-hero__media
      - block .bt-hero__slide [LOOP]
…
    - block .bt-hero__panel
      - block .bt-hero__card
…
  - code

## Block | Media  `block-media`  (gutenbricks_block)
**Meta:** `bt_media_bg` select [bg--primary, bg--secondary, bg--light, bg--ultra-light, bg--dark, bg--ultra-dark]
### Root: Media
- section<section> .bt-media
  - gb-inner-blocks .bt-media__inner [INNER-BLOCKS]

## Block | Panel  `block-panel`  (gutenbricks_block)
**Meta:** `bt_panel_bg` select [bg--primary, bg--secondary, bg--light, bg--ultra-light, bg--dark, bg--ultra-dark] · `bt_panel_colour_class` select [bg--ultra-light, bg--primary, bg--dark, bg--ultra-dark] · `bt_panel_colour` color · `bt_panel_heading_style` select [heading--accent]
### Variant: Option One (Text) `bt_panel_text`
- section<section> .bt-panel
  - block .bt-panel__inner
    - div .bt-panel__tint
    - block .bt-panel__col.bt-panel__brand
      - image .bt-panel__logo [bind:bt_panel_logo]
      - heading<h2> .bt-panel__heading [bind:bt_panel_heading]
    - block .bt-panel__col.bt-panel__body
      - gb-inner-blocks .bt-content [INNER-BLOCKS]
### Variant: Option Two (Media) `bt_panel_media`
- section<section> .bt-panel.bt-panel--media
  - block .bt-panel__inner
    - div .bt-panel__tint
    - block .bt-panel__col
      - heading<h2> .bt-panel__heading [bind:bt_panel_heading]
      - text-basic<p> .bt-panel__lead [bind:bt_panel_lead]
      - button<a> .bt-panel__btn.btn--chevron [bind:bt_panel_button]
    - image<figure> .bt-panel__media [bind:bt_panel_media]

## Block | Panel Stack  `block-panel-stack`  (gutenbricks_block)
**Meta:** `bt_panel_stack_bg` select [bg--ultra-light]
### Root: Panel Stack
- section<section> .bt-panel-stack
  - div .bt-panel-stack__grid
    - heading<h2> .bt-panel-stack__heading [bind:bt_panel_stack_heading]
    - block .bt-panel-stack__content
      - text-basic<p> .bt-panel-stack__lead [bind:bt_panel_stack_lead]
      - button<a> .bt-panel-stack__cta.btn--chevron [bind:bt_panel_stack_cta]
  - div .bt-panel-stack__split
    - div .bt-panel-stack__media
      - div .bt-panel-stack__frame
…
    - block<ul> .bt-panel-stack__list
      - block<li> .bt-panel-stack__item.bt-stack-card
…
      - block<li> .bt-panel-stack__item.bt-stack-card
…
      - block<li> .bt-panel-stack__item.bt-stack-card
…
      - block<li> .bt-panel-stack__item.bt-stack-card
…

## Block | Process  `block-process`  (gutenbricks_block)
**Meta:** `bt_process_bg` select [bg--primary, bg--secondary, bg--light, bg--ultra-light, bg--dark, bg--ultra-dark] · `bt_process_heading_style` select [heading--accent]
### Root: Process
- section<section> .bt-process
  - div .bt-process__split
    - div .bt-process__aside
      - block .bt-process__sticky
…
    - block<ol> .bt-process__list.bt-stack-list
      - block<li> .bt-process__item.bt-stack-card
…
      - block<li> .bt-process__item.bt-stack-card
…
      - block<li> .bt-process__item.bt-stack-card
…
      - block<li> .bt-process__item.bt-stack-card
…
      - block<li> .bt-process__item.bt-stack-card
…
      - block<li> .bt-process__item.bt-stack-card
…

## Block | Publications  `block-publications`  (gutenbricks_block)
**Meta:** `bt_publications_bg` select [bg--primary, bg--primary-semi-light, bg--secondary, bg--light, bg--ultra-light, bg--dark, bg--ultra-dark]
### Root: Publications
- section<section> .bt-columns.bt-columns--divided
  - block .bt-columns__wrap.grid--2-3.grid--m-1
    - block .bt-columns__col
      - block<ul> .bt-pills
…
      - block .bt-stats.bt-stats--display
…
    - block .bt-columns__col.order--first-m
      - block .bt-columns__head
…
      - block .bt-buttons
…

## Block | Split Slider  `block-split-slider`  (gutenbricks_block)
**Meta:** `bt_splitslider_bg` select [bg--ultra-light, bg--dark]
### Root: Split Slider
- section .bt-splitslider
  - div .bt-splitslider__grid
    - block .bt-splitslider__intro
      - heading<h2> .bt-splitslider__heading [bind:bt_splitslider_heading]
      - text .bt-splitslider__lead [bind:bt_splitslider_lead]
    - block .bt-splitslider__panel
      - slider-nested .bt-splitslider__slider
…
      - block .bt-sliderbar.bt-splitslider__sliderbar
…

## Block | Steps  `block-steps`  (gutenbricks_block)
**Meta:** `bt_steps_bg` select [bg--primary, bg--secondary, bg--light, bg--ultra-light, bg--dark, bg--ultra-dark] · `bt_steps_heading_style` select [heading--accent]
### Root: Steps
- section<section> .bt-steps
  - div .bt-steps__grid
    - heading<h2> .bt-steps__heading [bind:bt_steps_heading]
    - text-basic<p> .bt-steps__lead [bind:bt_steps_lead]
  - block<ol> .bt-steps__list
    - block<li> .bt-steps__item
      - div<custom> .bt-steps__number
      - block .bt-steps__body
…
    - block<li> .bt-steps__item
      - div<custom> .bt-steps__number
      - block .bt-steps__body
…
    - block<li> .bt-steps__item
      - div<custom> .bt-steps__number
      - block .bt-steps__body
…
    - block<li> .bt-steps__item
      - div<custom> .bt-steps__number
      - block .bt-steps__body
…

## Block | Tests Directory  `block-tests-directory`  (gutenbricks_block)
### Root: Tests directory
- section<section> .bt-dir.bg--dark
  - block .bt-dir__wrap
    - block .bt-dir__header
      - heading<h2> .bt-dir__heading [bind:bt_dir_heading]
      - block .bt-dir__header-wrap
…
    - block .bt-dir__content
      - gb-inner-blocks [INNER-BLOCKS]

## Tests Directory  `tests-directory`  (content)
### Root: Tests directory
- block .bt-dir-list.bg--dark
  - block .bt-filters.flex--row.form--dark
    - filter-select .bt-select-choices.bt-dir-list__field
    - filter-select .bt-select-choices.bt-dir-list__field
    - filter-select .bt-select-choices.bt-dir-list__field.bt-dir-list__method-filter
    - block .bt-sort.bt-dir-list__field
      - filter-select .bt-select-choices
    - block .bt-search-wrapper.bt-dir-list__field.bt-dir-list__field--search
      - filter-search .bt-search-wrapper__input.bt-search-input
      - icon .bt-search-wrapper__icon
      - code
  - block .bt-dir-list__methods
    - block .bt-dir-list__method [LOOP]
      - heading<h3> .bt-dir-list__method-title
      - heading<h3> .bt-dir-list__method-title
      - text-basic<p> .bt-dir-list__method-text
    - code
  - block .bt-dir-list__meta
    - text-basic<p> .bt-dir-list__count
    - filter-submit .bt-filter-reset
  - block<ul> .bt-dir-list__grid.bt-list-ul.grid--4.grid--m-2.grid-gap.stretch
    - block<li> .bt-dir-list__item [LOOP]
      - block .bt-dir-card.card
…
  - block .bt-dir-list__empty
    - text-basic<p>
    - filter-submit .bt-dir-list__clear
  - block .bt-archive-navigation
    - button<button> .btn--chevron
    - div<button> .brxe-text-link--btn
      - text-basic<span>
    - pagination .bt-pagination

## Component: bhpscj  `bhpscj`
**Props:** `Layout` class · `Card Padding` text · `Toggle Taxonomy` toggle · `Toggle Excerpt` toggle · `Toggle Date` toggle · `Toggle Button` toggle · `Toggle Avatar` toggle
- block .bt-avatar-card
  - block .bt-avatar-card__content-wrapper
    - slot
    - div
      - heading<h3> .h--4.bt-avatar-card__heading
      - text-basic<p> .ui-avatar-card-alpha__bio
      - block
…
      - button .bt-avatar-card__button
  - div .bt-avatar-card__avatar-wrapper
    - image<figure> .bt-avatar-card__avatar

## Component: tbcatb  `tbcatb`
**Props:** `Layout` class · `Card Padding` text · `Toggle Taxonomy` toggle · `Toggle Excerpt` toggle · `Toggle Date` toggle · `Toggle Button` toggle · `Toggle Icon` toggle
- block .bt-icon-card
  - block .bt-icon-card__content-wrapper
    - slot
    - div
      - heading<h3> .bt-icon-card__heading.h--4
      - text-basic<p> .bt-icon-card__excerpt
      - text-link .bt-icon-card__link
      - button .bt-icon-card__button
  - block .bt-icon-card__icon-wrapper
    - icon .bt-icon-card__icon

## Component: btgrid  `btgrid`
**Props:** `Columns` class · `Tablet` class · `Mobile` class · `Gap` class · `Align Items` class
- block .bt-grid
  - slot

## Component: wipqfj  `wipqfj`
**Props:** `Layout` class · `Card Variables` text · `Toggle Taxonomy` toggle · `Toggle Excerpt` toggle · `Toggle Date` toggle · `Toggle Button` toggle · `Toggle Author` toggle · `Toggle Media` toggle · `Toggle Media Carousel` toggle · `Toggle Media Taxonomy` toggle
- block<article> .bt-blog-card
  - block .bt-blog-card__content-wrapper
    - heading<h3> .bt-blog-card__heading.h--4.clickable-parent
    - post-taxonomy .bt-blog-card__taxonomy.bt-eyebrow
    - post-excerpt .bt-blog-card__excerpt
    - block .bt-blog-card__meta
      - text-basic<p> .bt-meta__cat
      - text-basic<custom> .bt-meta__date
      - post-reading-time .bt-meta__reading-time
    - button .bt-blog-card__button
  - block .bt-blog-card__author
    - image<figure> .bt-blog-card__author-img.bt-author-avatar-small
    - text-basic<p> .bt-blog-card__author-name
  - block .bt-blog-card__media-wrapper
    - carousel .bt-card-carousel
  - block .bt-blog-card__media-wrapper
    - image .bt-blog-card__media
    - block<ul> .bt-list-ul
      - block<li> .bt-taxonomyloop-card1 [LOOP]
…

## Component: ihkthc  `ihkthc`
**Props:** `Text` text · `Style` select · `Size` select · `Link` link · `Outline` toggle
- button<a> .btn--chevron

## Component: lgtkqb  `lgtkqb`
**Props:** `Link` link · `Text` text
- text-link .bt-link

## Component: mxebtd  `mxebtd`
**Props:** `Background` class · `Query` query · `Hide Header` toggle · `Heading` text · `Accent Heading` text
- section .bt-blog
  - block .bt-blog__header.grid--2
    - block .bt-blog__head
      - heading<h2> .bt-blog__heading
      - text-basic<span> .bt-eyebrow.order--first
    - div .bt-blog__content
      - text .bt-blog__text
      - block .bt-sliderbar.bt-splitslider__sliderbar
…
  - block .bt-blog__wrap
    - slider-nested .bt-blog-carousel.bt-carousel-component--full
      - block .bt-carousel__slide [LOOP]
…
    - block .bt-slider-nav
      - div .bt-slider-nav__arrows
…

## Component: btlkit  `btlkit`
**Props:** `Label` text · `Link` link
- div<a> .bt-link-item
  - text-basic<span> .bt-link-item__label
  - div<custom> .bt-link-item__icon
    - icon

## Component: bt-dir-cards  `bdircd`
- block .bt-dir-card
  - block
    - text-basic<span>
    - text-basic<span>
    - block
      - code
  - text-basic<p>
  - text-basic<p>
  - block
    - text-basic<span>
    - text-basic<span>
    - text-basic<span>

## Component: ittdzz  `ittdzz`
**Props:** `Source` select · `Video ID or file URL` text · `Poster` image · `Heading` text · `Controls` toggle
- div .bt-video
  - video .bt-video__player
  - heading<h2> .bt-video__heading

