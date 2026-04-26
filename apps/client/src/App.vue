<template>
  <BApp>
    <div class="app-shell">
      <header class="app-header border-bottom border-secondary-subtle">
        <div
          class="container py-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
        >
          <RouterLink class="brand-link" to="/">Reverse Sapper</RouterLink>
        </div>
      </header>

      <RouterView />
    </div>
  </BApp>
</template>
