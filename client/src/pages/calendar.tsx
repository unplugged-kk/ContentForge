import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui-shared/confirm-dialog";
import { ErrorState } from "@/components/ui-shared/error-state";
import { ChannelIcon } from "@/components/ui-shared/channel-icon";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CONTENT_PILLARS } from "@/lib/constants";
import { ChevronLeft, ChevronRight, Clock, Sparkles, Loader2, TrendingUp, X, Trash2 } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from "date-fns";
import type { Post, Tweet } from "@shared/schema";
import { XPostPreview } from "@/components/x-post-preview";

interface PostWithTweets extends Post {
  tweets: Tweet[];
}

interface BestTimeSlot {
  day: string;
  times: string[];
  engagement: string;
}

function PlatformBadge({ platform }: { platform: string }) {
  return (
    <Badge variant="secondary" className="text-xs gap-1">
      <ChannelIcon channel={platform} decorative />
      <span className="capitalize">{platform}</span>
    </Badge>
  );
}

export default function CalendarPage({ hideHeader = false }: { hideHeader?: boolean } = {}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedPost, setSelectedPost] = useState<PostWithTweets | null>(null);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("08:00");
  const [showBestTimes, setShowBestTimes] = useState(false);
  const [bestTimesPlatform, setBestTimesPlatform] = useState<"x" | "threads">("x");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const { data: posts = [], isLoading, isError, refetch } = useQuery<PostWithTweets[]>({
    queryKey: ["/api/posts"],
  });

  const {
    data: bestTimes,
    isLoading: bestTimesLoading,
    isError: bestTimesError,
    refetch: refetchBestTimes,
  } = useQuery<{ x: BestTimeSlot[]; threads: BestTimeSlot[] }>({
    queryKey: ["/api/schedule/best-times"],
    enabled: showBestTimes,
  });

  const scheduleMutation = useMutation({
    mutationFn: async ({ id, scheduledAt }: { id: number; scheduledAt: string }) => {
      const res = await apiRequest("PATCH", `/api/posts/${id}/status`, {
        status: "scheduled",
        scheduledAt,
      });
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Post scheduled" });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setSelectedPost(null);
    },
  });

  const unscheduleMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("POST", `/api/posts/${id}/unschedule`, {});
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Removed from calendar" });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setSelectedPost(null);
    },
    onError: (err: any) => {
      toast({ title: "Failed to remove schedule", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/posts/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "Post deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setSelectedPost(null);
      setConfirmDeleteOpen(false);
    },
    onError: (err: any) => {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    },
  });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const getPostsForDay = (day: Date) =>
    posts.filter((p) => {
      const date = p.scheduledAt ? new Date(p.scheduledAt) : new Date(p.createdAt);
      return isSameDay(date, day);
    });

  const getPillarColor = (pillarId: number | null) => {
    if (!pillarId) return "#6B7280";
    return CONTENT_PILLARS.find((p) => p.id === pillarId)?.color || "#6B7280";
  };

  const getStatusStyle = (status: string | null) => {
    switch (status) {
      case "draft": return "bg-muted text-muted-foreground";
      case "ready": return "bg-info/10 text-info";
      case "scheduled": return "bg-warning/10 text-warning";
      case "posted": return "bg-success/10 text-success";
      case "failed": return "bg-destructive/10 text-destructive";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const engagementColor = (level: string) => {
    if (level === "highest") return "text-success";
    if (level === "high") return "text-info";
    return "text-muted-foreground";
  };

  const currentBestTimes = bestTimes?.[bestTimesPlatform] || [];

  function openPostDialog(post: PostWithTweets) {
    setSelectedPost(post);
    const base = post.scheduledAt ? new Date(post.scheduledAt) : new Date(Date.now() + 10 * 60 * 1000);
    setScheduleDate(base.toISOString().slice(0, 10));
    setScheduleTime(`${String(base.getHours()).padStart(2, "0")}:${String(base.getMinutes()).padStart(2, "0")}`);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        {!hideHeader && (
          <div>
            <h1 className="text-lg font-semibold" data-testid="text-calendar-title">Content Calendar</h1>
            <p className="text-xs text-muted-foreground">Plan and schedule your content</p>
          </div>
        )}
        <div className="flex items-center gap-2 ml-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowBestTimes(!showBestTimes)}
            className="gap-1.5"
            data-testid="button-best-times"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Best Times
          </Button>
          <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} aria-label="Previous month" data-testid="button-prev-month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium min-w-[140px] text-center" data-testid="text-current-month">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <Button size="icon" variant="ghost" className="h-9 w-9" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} aria-label="Next month" data-testid="button-next-month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {showBestTimes && (
        <div className="border-b bg-muted/20 p-3" data-testid="panel-best-times">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Best Times to Post</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setBestTimesPlatform("x")}
                  className={`pressable flex items-center gap-1 px-2 py-0.5 rounded text-xs ${bestTimesPlatform === "x" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"}`}
                  data-testid="button-best-times-x"
                >
                  <ChannelIcon channel="x" decorative className="h-3 w-3" /> X
                </button>
                <button
                  onClick={() => setBestTimesPlatform("threads")}
                  className={`pressable flex items-center gap-1 px-2 py-0.5 rounded text-xs ${bestTimesPlatform === "threads" ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/80"}`}
                  data-testid="button-best-times-threads"
                >
                  <ChannelIcon channel="threads" decorative className="h-3 w-3" /> Threads
                </button>
              </div>
            </div>
            <button onClick={() => setShowBestTimes(false)} aria-label="Dismiss best times" className="pressable text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>
          {bestTimesLoading ? (
            <div className="flex gap-2">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-32" />)}
            </div>
          ) : bestTimesError ? (
            <p className="text-xs text-destructive flex items-center gap-2" data-testid="text-best-times-error">
              Couldn't load the best-time recommendations.
              <Button size="sm" variant="outline" className="h-6 text-xs px-2" onClick={() => refetchBestTimes()}>
                Try again
              </Button>
            </p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {currentBestTimes.map((slot, i) => (
                <div key={i} className="flex-shrink-0 bg-card border rounded-md p-2 min-w-[120px]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">{slot.day}</span>
                    <span className={`text-xs font-medium capitalize ${engagementColor(slot.engagement)}`}>{slot.engagement}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {slot.times.map((t, j) => (
                      <button
                        key={j}
                        onClick={() => {
                          const [h, m] = t.split(":").length > 1 ? t.split(":") : t.replace(" AM", "").replace(" PM", "").split(":");
                          setScheduleTime(t.includes("PM") && parseInt(h) !== 12 ? `${parseInt(h) + 12}:${m || "00"}` : `${h.padStart(2, "0")}:${m || "00"}`);
                          toast({ title: `Time set to ${t} ${slot.day}` });
                        }}
                        className="pressable text-xs bg-muted hover:bg-primary/10 hover:text-primary px-1.5 py-0.5 rounded transition-colors"
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-auto p-4" tabIndex={0} aria-label="Calendar">
        {isLoading ? (
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: 35 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            title="Couldn't load scheduled posts"
            description="Something went wrong while loading your scheduled posts."
            onRetry={() => refetch()}
          />
        ) : (
          <>
            <div className="grid grid-cols-7 gap-1 mb-1">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-muted-foreground uppercase tracking-wider py-1">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((day) => {
                const dayPosts = getPostsForDay(day);
                const isToday = isSameDay(day, new Date());
                const isCurrentMonth = isSameMonth(day, currentMonth);
                return (
                  <div
                    key={day.toISOString()}
                    className={`min-h-[90px] rounded-md p-1.5 border transition-colors ${
                      isCurrentMonth ? "bg-card" : "bg-background"
                    } ${isToday ? "border-primary/40" : "border-transparent"}`}
                  >
                    {/* De-emphasis is carried by colour, never by `opacity`: an
                        `opacity-40` cell dimmed its own day number (and any post
                        pills) below 4.5:1 in BOTH themes. In-month days now use
                        full `text-foreground`; adjacent-month days stay on
                        `text-muted-foreground`, which is the AA-compliant floor. */}
                    <div
                      className={`text-xs mb-1 ${
                        isToday
                          ? "text-foreground font-semibold"
                          : isCurrentMonth
                            ? "text-foreground"
                            : "text-muted-foreground"
                      }`}
                      data-testid="text-calendar-day"
                      data-day-current-month={isCurrentMonth ? "true" : "false"}
                      data-day-today={isToday ? "true" : "false"}
                    >
                      {format(day, "d")}
                    </div>
                    <div className="space-y-0.5">
                      {dayPosts.slice(0, 3).map((post) => (
                        <button
                          key={post.id}
                          onClick={() => openPostDialog(post)}
                          className={`pressable w-full text-left rounded px-1 py-0.5 text-xs truncate ${getStatusStyle(post.status)}`}
                          style={{ borderLeft: `2px solid ${getPillarColor(post.pillarId)}` }}
                          data-testid={`button-calendar-post-${post.id}`}
                        >
                          {post.tweets?.[0]?.content?.substring(0, 30) || post.postType}
                        </button>
                      ))}
                      {dayPosts.length > 3 && (
                        <span className="text-xs text-muted-foreground pl-1">
                          +{dayPosts.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm">Post Details</DialogTitle>
          </DialogHeader>
          {selectedPost && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="secondary" className={getStatusStyle(selectedPost.status)}>
                  {selectedPost.status}
                </Badge>
                <PlatformBadge platform={selectedPost.targetPlatform || "both"} />
                <Badge variant="outline" className="text-xs">{selectedPost.postType}</Badge>
              </div>
              <XPostPreview
                tweets={[...(selectedPost.tweets || [])].sort((a, b) => a.position - b.position).map((t) => t.content)}
              />
              <div className="space-y-2">
                {selectedPost.tweets?.map((tweet, i) => (
                  <Card key={tweet.id} className="p-2">
                    <p className="text-xs text-muted-foreground mb-0.5">
                      {selectedPost.postType === "thread" ? `Tweet ${i + 1}` : "Content"}
                    </p>
                    <p className="text-sm">{tweet.content}</p>
                  </Card>
                ))}
              </div>
              {(selectedPost.status === "ready" || selectedPost.status === "scheduled") && (
                <div className="space-y-2 pt-2 border-t">
                  <p className="text-xs font-medium">
                    {selectedPost.status === "scheduled" ? "Reschedule this post" : "Schedule this post"}
                  </p>
                  {/* Make the target explicit before anything ships (WT-08). */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Target</span>
                    <PlatformBadge platform={selectedPost.targetPlatform || "both"} />
                  </div>
                  <div className="flex gap-2">
                    <Input
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="flex-1"
                      data-testid="input-schedule-date"
                    />
                    <Input
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      className="w-28"
                      data-testid="input-schedule-time"
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => {
                      if (scheduleDate) {
                        const localDateTime = new Date(`${scheduleDate}T${scheduleTime}:00`);
                        if (Number.isNaN(localDateTime.getTime()) || localDateTime.getTime() <= Date.now()) {
                          toast({ title: "Pick a future date and time", variant: "destructive" });
                          return;
                        }
                        scheduleMutation.mutate({
                          id: selectedPost.id,
                          scheduledAt: localDateTime.toISOString(),
                        });
                      }
                    }}
                    disabled={!scheduleDate || scheduleMutation.isPending}
                    data-testid="button-schedule"
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    {selectedPost.status === "scheduled" ? "Save New Time" : "Schedule"}
                  </Button>
                  {selectedPost.status === "scheduled" && (
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant="outline"
                        onClick={() => unscheduleMutation.mutate(selectedPost.id)}
                        disabled={unscheduleMutation.isPending}
                        data-testid="button-remove-from-calendar"
                      >
                        {unscheduleMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <X className="h-4 w-4 mr-2" />}
                        Remove from Calendar
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => setConfirmDeleteOpen(true)}
                        disabled={deleteMutation.isPending}
                        aria-label="Delete post"
                        data-testid="button-delete-scheduled-post"
                      >
                        {deleteMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Trash2 className="h-4 w-4 mr-2" />}
                        Delete Post
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={(open) => setConfirmDeleteOpen(open)}
        title="Delete post?"
        description="This will permanently remove this scheduled post."
        confirmLabel="Delete"
        destructive
        loading={deleteMutation.isPending}
        onConfirm={() => selectedPost && deleteMutation.mutate(selectedPost.id)}
      />
    </div>
  );
}
