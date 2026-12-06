<script lang="ts">
    import cx from "#lib/cx.ts";
    import type { ClassValue } from "clsx";
    import type { HTMLTextareaAttributes } from "svelte/elements";

    type Props = {
        class?: ClassValue;
        value?: string;
    } & HTMLTextareaAttributes;

    const { value = "", class: classValue, ...restProps }: Props = $props();
</script>

<textarea
    class={cx(
        "border-background-800 field-sizing-content w-full overflow-auto rounded border-2 p-2 outline-0",
        classValue,
    )}
    {value}
    {...restProps}></textarea>
