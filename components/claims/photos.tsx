"use client"

import { useEffect, useState } from "react"
import { Camera, X } from "lucide-react"
import { useDropzone } from "react-dropzone"
import { maxPhotos, photoIssue } from "@/lib/claims/photos"

function Preview({ file, remove }: { file: File; remove: (message?: string) => void }) {
	const [url, setUrl] = useState("")
	useEffect(() => {
		// free the preview when a photo leaves the list
		const src = URL.createObjectURL(file)
		setUrl(src)
		return () => URL.revokeObjectURL(src)
	}, [file])

	return (
		<figure className="relative min-w-0">
			{url && (
				<img
					className="h-28 w-full rounded-lg object-contain bg-slate-100"
					src={url}
					alt={file.name}
					onError={() => remove("Couldn’t open this photo. Try a different file.")}
				/>
			)}
			<figcaption className="truncate text-xs mt-1">{file.name}</figcaption>
			<button
				type="button"
				aria-label={"Remove " + file.name}
				onClick={() => remove()}
				className="absolute right-1 top-1 p-2 bg-black/80 rounded-full text-white"
			>
				<X size={18} />
			</button>
		</figure>
	)
}

interface PhotoProps {
	files: File[]
	update: React.Dispatch<React.SetStateAction<File[]>>
}

export function Photos({ files, update }: PhotoProps) {
	const [errors, setErrors] = useState<string[]>([])
	const { getRootProps, getInputProps, isDragActive } = useDropzone({
		accept: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] },
		onDrop(accepted, rejected) {
			const next = [...files]
			const messages = rejected.map((item) => item.file.name + " — choose JPG, PNG or WebP.")
			for (const file of accepted) {
				const issue = photoIssue(file, next)
				if (issue) messages.push(file.name + " — " + issue)
				else next.push(file)
			}
			setErrors(messages)
			if (next.length !== files.length) update(next)
		},
	})
	return (
		<>
			<p>
				Include a wide view, a close-up and a second angle if available. Keep your originals. Photos
				stay in this tab. Choose the optional AI check after adding photos.
			</p>
			<div
				{...getRootProps({ role: "button", "aria-label": "Add photos" })}
				className={
					"cursor-pointer rounded-xl border-2 border-dashed p-6 text-center " +
					(isDragActive ? "bg-red-50 border-red-600" : "border-slate-300 hover:bg-slate-50")
				}
			>
				<input {...getInputProps()} />
				<Camera className="mx-auto mb-2 text-red-700" />
				<strong>{isDragActive ? "Drop photos here" : "Choose photos or drag them here"}</strong>
				<p className="text-sm">
					JPG, PNG or WebP · 10 MB each · {files.length}/{maxPhotos} added
				</p>
			</div>
			{errors.length > 0 && (
				<div role="alert" className="text-red-800 break-words">
					{errors.join(" ")}
				</div>
			)}
			<div className="previews grid grid-cols-2 sm:grid-cols-3 gap-3">
				{files.map((file) => (
					<Preview
						key={JSON.stringify([file.name, file.size, file.lastModified])}
						file={file}
						remove={(message) => {
							update((prev) => prev.filter((other) => other !== file))
							setErrors(message ? [file.name + " — " + message] : [])
						}}
					/>
				))}
			</div>
		</>
	)
}
