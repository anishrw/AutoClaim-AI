export const maxPhotos = 8
export const maxBytes = 10 * 1024 * 1024
export const formats = ["image/jpeg", "image/png", "image/webp"]

export function photoIssue(file: File, existing: File[]) {
	if (existing.length >= maxPhotos) return "Limit reached. Remove a photo to add another."
	if (!formats.includes(file.type)) return "Choose a JPG, PNG or WebP photo."
	if (!file.size || file.size > maxBytes) return "Choose a nonempty photo up to 10 MB."
	if (
		existing.some(
			(item) =>
				item.name === file.name && item.size === file.size && item.lastModified === file.lastModified,
		)
	) {
		return "That photo is already on the list."
	}
	return null
}
