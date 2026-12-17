<script>
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import Navigation from '$components/nav/Navigation.svelte';
	import ToastMessage from '$components/message/MessageToast.svelte';
	import LightSwitch from '$components/common/LightSwitch.svelte';
	import Drawer from '$components/common/Drawer.svelte';
	import { Avatar } from '@skeletonlabs/skeleton-svelte';
	import { url } from '$utils/url';

	let { children } = $props();
</script>

<svelte:head>
	<title>Marshal Taylor</title>
</svelte:head>

{#if browser}
<ToastMessage />
{/if}

<div class="flex flex-col h-svh overflow-hidden">
	<!-- Header -->
	<header class="bg-surface-50-950 p-2 md:p-4 shadow-md z-10">
		<div class="flex justify-between items-center">
			<a class="h4" href="/">Marshal Taylor</a>
			<div class="flex gap-4 items-center">
				{#if page.data.user}
				<a href="{url('profile')}" class="cursor-pointer">
					<Avatar class="size-10 border-4 border-surface-300-700 hover:border-primary-500!">
						<Avatar.Fallback>{page.data.user.username?.charAt(0)}</Avatar.Fallback>
					</Avatar>
				</a>
				{/if}

				<LightSwitch/>

				<Drawer/>
			</div>
		</div>
	</header>

	<div class="flex h-full overflow-hidden">
		<!-- Left Sidebar -->
		<aside class="p-4 bg-surface-50-950 hidden md:block border-r border-surface-500/30">
			<Navigation/>
		</aside>
		<!-- Main Content -->
		<div class="flex justify-between flex-col overflow-y-auto w-full">
			<main class="space-y-4 p-4">
				{@render children()}
			</main>
			<footer class="p-4 bg-surface-500/20">
				<div class="flex justify-between">
					<div>&copy; {new Date().getFullYear()} Marshal Taylor</div>
					<div class="text-xl">
						<a href="https://www.youtube.com/@mpt777" aria-label="YouTube">
							<i class="ri-youtube-fill"></i>
						</a>
						<a href="https://github.com/mpt777" aria-label="GitHub">
							<i class="ri-github-fill"></i>
						</a>
					</div>
				</div>
			</footer>
		</div>
	</div>
</div>
