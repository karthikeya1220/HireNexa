"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"

import { Upload, FileText, X, FileUp, CloudUpload, Clock, Trash2 } from "lucide-react"

import { useAuth } from "@/context/auth-context"
import { generateUUID } from "@/utils/generate-id"
import { useToast } from "@/hooks/use-toast"
import { analyzeResume, type AnalysisResult } from "@/utils/analyze-resume"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import apiClient from "@/lib/api-client"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

// Resume queue item type
interface ResumeQueueItem {
  id: string
  file: File
  status: "queued" | "uploading" | "analyzing" | "success" | "error"
  progress: number
  errorMessage?: string
  result?: AnalysisResult
  vendorId?: string | null
  vendorName?: string | null
  uploadedAt: Date
  fileHash?: string
}

// Modify the Vendor interface to include _id instead of id
interface Vendor {
  _id: string
  name: string
  address?: string
  contact_person?: string
  country?: string
  email?: string
  phone?: string
  state?: string
  status?: string
}

// Add this interface for the vendor API response
interface VendorApiResponse {
  _id: string
  name: string
  address?: string
  contact_person?: string
  country?: string
  email?: string
  phone?: string
  state?: string
  status?: string
}

export function DragDropUpload() {
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<"idle" | "processing">("idle")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { user } = useAuth()
  const { toast } = useToast()

  // Resume queue state
  const [resumeQueue, setResumeQueue] = useState<ResumeQueueItem[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [processedCount, setProcessedCount] = useState(0)
  const [totalToProcess, setTotalToProcess] = useState(0)

  // Add these new states
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [selectedVendor, setSelectedVendor] = useState<string>("no-vendor")
  const [isLoadingVendors, setIsLoadingVendors] = useState(true)

  // Function to fetch vendors from the API
  useEffect(() => {
    const fetchVendors = async () => {
      setIsLoadingVendors(true)
      try {
        // Use API client to fetch vendors with proper typing
        const vendorsList = await apiClient.vendors.getAll() as VendorApiResponse[];
        
        // Map to the format our component expects
        const mappedVendors = vendorsList.map((vendor: VendorApiResponse) => ({
          _id: vendor._id,
          name: vendor.name,
          address: vendor.address,
          contact_person: vendor.contact_person,
          country: vendor.country,
          email: vendor.email,
          phone: vendor.phone,
          state: vendor.state,
          status: vendor.status,
        }));
        
        setVendors(mappedVendors);
      } catch (error) {
        console.error("Error fetching vendors:", error)
      } finally {
        setIsLoadingVendors(false)
      }
    }

    fetchVendors()
  }, [])

  // Process the next resume in the queue
  useEffect(() => {
    const processNextResume = async () => {
      // Find the next queued resume
      const nextResumeIndex = resumeQueue.findIndex((item) => item.status === "queued")

      if (nextResumeIndex === -1 || !isProcessing) {
        // No more resumes to process or processing paused
        if (isProcessing && resumeQueue.every((item) => ["success", "error"].includes(item.status))) {
          setIsProcessing(false)
        }
        return
      }

      // Get the resume to process
      const resumeToProcess = { ...resumeQueue[nextResumeIndex] }
      resumeToProcess.status = "uploading"
      resumeToProcess.progress = 10

      // Update the queue
      const updatedQueue = [...resumeQueue]
      updatedQueue[nextResumeIndex] = resumeToProcess
      setResumeQueue(updatedQueue)

      try {
        const file = resumeToProcess.file
        
        // Make sure we have a user
        if (!user || !user.uid || !user.email) {
          throw new Error("User not authenticated")
        }

        // Get vendor info if selected
        let vendorId = null
        let vendorName = null
        
        if (selectedVendor && selectedVendor !== "no-vendor") {
          const vendor = vendors.find((v) => v._id === selectedVendor)
          if (vendor) {
            vendorId = vendor._id
            vendorName = vendor.name
          }
        }

        // Start analysis
        resumeToProcess.status = "analyzing"
        resumeToProcess.progress = 40
        updatedQueue[nextResumeIndex] = resumeToProcess
        setResumeQueue(updatedQueue)

        // Call the resume analysis function
        const results = await analyzeResume(file, user.uid, user.email, vendorId, vendorName)

        // Update with success
        resumeToProcess.status = "success"
        resumeToProcess.progress = 100
        resumeToProcess.result = results.analysis
        
        updatedQueue[nextResumeIndex] = resumeToProcess
        setResumeQueue(updatedQueue)
        setProcessedCount((prev) => prev + 1)

        toast({
          title: "Resume processed successfully",
          description: `${file.name} has been analyzed and saved.`,
        })
      } catch (error: unknown) {
        console.error("Error processing resume:", error)

        // Type guard for ApiError
        const errorMessage = error instanceof Error ? error.message : "Unknown error occurred"

        // Update with error
        resumeToProcess.status = "error"
        resumeToProcess.progress = 100
        resumeToProcess.errorMessage = errorMessage
        
        updatedQueue[nextResumeIndex] = resumeToProcess
        setResumeQueue(updatedQueue)
        setProcessedCount((prev) => prev + 1)

        toast({
          variant: "destructive",
          title: "Error processing resume",
          description: errorMessage,
        })
      }
    }

    // Call the process function if we're processing
    if (isProcessing) {
      processNextResume()
    }
  }, [resumeQueue, isProcessing, user, selectedVendor, vendors, toast])

  // Function to validate if a file is actually a resume
  // const validateResumeContent = async (file: File): Promise<{ valid: boolean; message?: string }> => {
  //   try {
  //     // Check file extension first
  //     const extension = file.name.split(".").pop()?.toLowerCase()
  //     if (!["pdf", "docx", "doc"].includes(extension || "")) {
  //       return { valid: false, message: "Only PDF, DOCX, and DOC files are supported" }
  //     }

  //     // For PDF files, we can check the header
  //     if (extension === "pdf") {
  //       const buffer = await file.arrayBuffer()
  //       const bytes = new Uint8Array(buffer.slice(0, 5))
  //       const header = Array.from(bytes)
  //         .map((byte) => byte.toString(16))
  //         .join("")

  //       // PDF files start with %PDF- (hex: 25504446)
  //       if (!header.startsWith("255044")) {
  //         return { valid: false, message: "Invalid PDF file format" }
  //       }
  //     }

  //     // For DOCX files, check for the ZIP signature
  //     if (extension === "docx") {
  //       const buffer = await file.arrayBuffer()
  //       const bytes = new Uint8Array(buffer.slice(0, 4))
  //       const header = Array.from(bytes)
  //         .map((byte) => byte.toString(16))
  //         .join("")

  //       // DOCX files are ZIP files and start with PK (hex: 504B)
  //       if (!header.startsWith("504b")) {
  //         return { valid: false, message: "Invalid DOCX file format" }
  //       }
  //     }

  //     // For DOC files, check for the DOC signature
  //     if (extension === "doc") {
  //       const buffer = await file.arrayBuffer()
  //       const bytes = new Uint8Array(buffer.slice(0, 8))
  //       const header = Array.from(bytes)
  //         .map((byte) => byte.toString(16))
  //         .join("")

  //       // DOC files start with D0CF11E0 (hex: D0CF11E0)
  //       if (!header.includes("d0cf11e0")) {
  //         return { valid: false, message: "Invalid DOC file format" }
  //       }
  //     }

  //     // Check file size (resumes are typically under 10MB)
  //     if (file.size > 10 * 1024 * 1024) {
  //       return { valid: false, message: "File is too large. Resumes should be under 10MB" }
  //     }

  //     // Check if file is empty
  //     if (file.size === 0) {
  //       return { valid: false, message: "File is empty" }
  //     }

  //     return { valid: true }
  //   } catch (error) {
  //     console.error("Error validating resume:", error)
  //     return { valid: false, message: "Error validating file" }
  //   }
  // }

  // Event handlers for drag and drop
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      addFilesToQueue(Array.from(files))
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      addFilesToQueue(Array.from(files))
    }
  }

  // Add files to the queue
  const addFilesToQueue = (files: File[]) => {
    // Filter for only PDF, DOCX, DOC files
    const validFiles = files.filter((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase()
      return ["pdf", "docx", "doc"].includes(extension || "")
    })

    if (validFiles.length === 0) {
      toast({
        title: "Invalid files",
        description: "Please upload only PDF, DOCX, or DOC files",
        variant: "destructive",
      })
      return
    }

    // Create queue items
    const newQueueItems: ResumeQueueItem[] = validFiles.map((file) => ({
      id: generateUUID(),
      file,
      status: "queued",
      progress: 0,
      uploadedAt: new Date(),
      vendorId: selectedVendor,
      vendorName: selectedVendor === "no-vendor" ? null : vendors.find((v) => v._id === selectedVendor)?.name || null,
    }))

    // Add to queue
    setResumeQueue((prev) => [...prev, ...newQueueItems])

    // Start processing if not already
    if (!isProcessing) {
      setIsProcessing(true)
      setUploadStatus("processing")
      setTotalToProcess((prev) => prev + newQueueItems.length)
    } else {
      setTotalToProcess((prev) => prev + newQueueItems.length)
    }

    // Clear file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  // Remove item from queue
  const removeFromQueue = (id: string) => {
    setResumeQueue((prev) => prev.filter((item) => item.id !== id))
  }

  // Reset the entire queue
  const resetQueue = () => {
    setResumeQueue([])
    setIsProcessing(false)
    setProcessedCount(0)
    setTotalToProcess(0)
    setUploadStatus("idle")
  }

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  // Format date
  const formatDate = (date: Date): string => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    // If less than a minute ago
    if (diff < 60 * 1000) {
      return "Just now"
    }

    // If less than an hour ago
    if (diff < 60 * 60 * 1000) {
      const minutes = Math.floor(diff / (60 * 1000))
      return `${minutes} minute${minutes !== 1 ? "s" : ""} ago`
    }

    // If today
    if (date.toDateString() === now.toDateString()) {
      return `Today, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    }

    // If yesterday
    const yesterday = new Date(now)
    yesterday.setDate(now.getDate() - 1)
    if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    }

    // Otherwise show full date
    return date.toLocaleDateString() + ", " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const statusLabel: Record<string, string> = {
    queued: "Queued",
    uploading: "Uploading",
    analyzing: "Analyzing",
    success: "Complete",
    error: "Failed",
  }

  return (
    <div className="w-full">
      {uploadStatus === "idle" ? (
        <div
          className={`rounded-xl border-2 border-dashed bg-card transition-colors ${
            isDragging ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/40"
          }`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center px-6 py-12">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <CloudUpload size={24} strokeWidth={1.5} />
            </div>

            <h3 className="mb-1 text-lg font-medium">
              {isDragging ? "Drop to upload" : "Upload resumes"}
            </h3>

            <p className="mb-6 max-w-md text-center text-sm text-muted-foreground">
              Drag files here or browse. Each one is parsed and scored against the job it was uploaded for.
            </p>

            <div className="mb-6 w-full max-w-sm">
              <label className="mb-1.5 block text-[13px] font-medium">Vendor</label>
              <Select value={selectedVendor} onValueChange={setSelectedVendor} disabled={isLoadingVendors}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={isLoadingVendors ? "Loading vendors" : "No vendor"} />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <SelectItem value="no-vendor">No vendor</SelectItem>
                  {vendors.map((vendor) => (
                    <SelectItem key={vendor._id} value={vendor._id}>
                      <div className="flex flex-col">
                        <span>{vendor.name}</span>
                        {vendor.state && vendor.country && (
                          <span className="text-xs text-muted-foreground">
                            {vendor.state}, {vendor.country}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
              <div className="relative">
                <input
                  type="file"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  onChange={handleFileInputChange}
                  accept=".pdf,.docx,.doc"
                  ref={fileInputRef}
                  multiple
                />
                <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
                  <FileUp size={16} strokeWidth={1.5} />
                  Browse files
                </button>
              </div>

              <p className="figure text-xs text-muted-foreground">PDF, DOCX, DOC</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card">
          <div className="p-5">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <FileText size={16} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-sm font-medium">Processing resumes</h3>
                  <p className="figure text-xs text-muted-foreground">
                    {processedCount} of {totalToProcess} complete
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Add files"
                >
                  <Upload size={16} strokeWidth={1.5} />
                </button>
                <button
                  onClick={resetQueue}
                  className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Close"
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div className="mb-5">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Overall progress</span>
                <span className="figure">{totalToProcess > 0 ? Math.round((processedCount / totalToProcess) * 100) : 0}%</span>
              </div>
              <Progress value={totalToProcess > 0 ? (processedCount / totalToProcess) * 100 : 0} className="h-1" />
            </div>

            <h4 className="mb-2 text-xs text-muted-foreground">Queue</h4>

            <div className="max-h-[400px] space-y-2 overflow-y-auto pr-1">
              {resumeQueue.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border py-6 text-center text-sm text-muted-foreground">
                  No resumes in queue
                </div>
              ) : (
                resumeQueue.map((item) => (
                  <div key={item.id} className="rounded-lg border border-border p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center">
                        <div className="mr-3 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                          <FileText size={15} strokeWidth={1.5} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate text-[13px] font-medium">{item.file.name}</h3>
                          <div className="flex items-center text-xs text-muted-foreground">
                            <Clock size={11} strokeWidth={1.5} className="mr-1" />
                            <span className="figure">{formatDate(item.uploadedAt)}</span>
                            <span className="mx-1.5">·</span>
                            <span className="figure">{formatFileSize(item.file.size)}</span>
                            {item.vendorName && (
                              <>
                                <span className="mx-1.5">·</span>
                                <span className="truncate">{item.vendorName}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-shrink-0 items-center gap-1.5">
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              backgroundColor:
                                item.status === "success"
                                  ? "hsl(var(--positive))"
                                  : item.status === "error"
                                    ? "hsl(var(--destructive))"
                                    : item.status === "analyzing"
                                      ? "hsl(var(--warning))"
                                      : "hsl(var(--muted-foreground))",
                            }}
                            aria-hidden
                          />
                          {statusLabel[item.status]}
                        </span>

                        {(item.status === "queued" || item.status === "error") && (
                          <button
                            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                            onClick={() => removeFromQueue(item.id)}
                            aria-label="Remove from queue"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        )}
                      </div>
                    </div>

                    {(item.status === "uploading" || item.status === "analyzing") && (
                      <div className="mt-2">
                        <Progress value={item.progress} className="h-1" />
                        <div className="mt-1 flex justify-between text-xs text-muted-foreground">
                          <span>{item.status === "uploading" ? "Uploading" : "Analyzing"}</span>
                          <span className="figure">{Math.round(item.progress)}%</span>
                        </div>
                      </div>
                    )}

                    {item.status === "error" && item.errorMessage && (
                      <div className="mt-2 rounded-md bg-destructive/10 p-2 text-[13px] text-destructive">
                        {item.errorMessage}
                      </div>
                    )}

                    {item.status === "success" && item.result && (
                      <div className="mt-2 rounded-md bg-muted/60 p-2 text-xs">
                        <div className="font-medium">Analysis complete</div>
                        <div className="mt-1 space-y-0.5 text-muted-foreground">
                          {item.result.name && (
                            <div className="flex justify-between gap-4">
                              <span>Name</span>
                              <span className="truncate text-foreground">{item.result.name}</span>
                            </div>
                          )}
                          {item.result.skills && item.result.skills.length > 0 && (
                            <div className="flex justify-between gap-4">
                              <span>Skills</span>
                              <span className="truncate text-foreground">
                                {item.result.skills.slice(0, 3).join(", ")}
                                {item.result.skills.length > 3 ? "…" : ""}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="mt-5 flex justify-center">
              <input
                type="file"
                className="hidden"
                onChange={handleFileInputChange}
                accept=".pdf,.docx,.doc"
                ref={fileInputRef}
                multiple
              />
              <Button onClick={() => fileInputRef.current?.click()} variant="outline">
                <Upload size={15} strokeWidth={1.5} className="mr-2" />
                Add more files
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
