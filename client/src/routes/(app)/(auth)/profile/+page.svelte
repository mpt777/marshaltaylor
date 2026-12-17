<script>
  let {data} = $props();
</script>

<svelte:head>
  <title>My Profile</title>
</svelte:head>

<div class="flex justify-center">
  <div class="site--card max-w-lg w-full">
    <section class="p-4">
      <h3 class="h3">Profile</h3>
    </section>
    <hr>
    <section class="p-4">
      <dl class="divide-y divide-gray-100">
        <div class="dl-horizontal">
          <dt>Username</dt>
          <dd class="text-muted">{data.profile.username}</dd>
        </div>
        <div class="dl-horizontal">
          <dt>Name</dt>
          <dd class="text-muted">{data.profile.first_name} {data.profile.last_name}</dd>
        </div>
        <div class="dl-horizontal">
          <dt>Email</dt>
          <dd class="text-muted">{data.profile.email}</dd>
        </div>
        <div class="dl-horizontal">
          <dt>Since</dt>
          <dd class="text-muted">{new Date(data.profile.date_joined).toLocaleDateString()}</dd>
        </div>
        <div class="dl-horizontal">
          <dt>Last Login</dt>
          <dd class="text-muted">{new Date(data.profile.last_login).toLocaleString()}</dd>
        </div>
      </dl>
    </section>
  </div>
</div>
