import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './ui/card'

export function NextMeetingsCardSkeleton() {
  return [
    'loading-card-1',
    'loading-card-2',
    'loading-card-3',
    'loading-card-4',
  ].map(skeletonId => (
    <Card className="@container/card" key={skeletonId}>
      <CardHeader>
        <CardDescription>
          <div className="h-3 w-1/2 bg-muted rounded animate-pulse mb-2" />
        </CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          <div className="h-7 w-2/3 bg-muted rounded animate-pulse mb-3" />
        </CardTitle>
        <CardAction>
          <div className="h-4 w-16 bg-muted rounded animate-pulse" />
        </CardAction>
      </CardHeader>
      <CardFooter className="flex-col items-start gap-1.5 text-sm">
        <div className="h-3 w-full bg-muted rounded animate-pulse mb-1" />
        <div className="h-3 w-3/4 bg-muted rounded animate-pulse" />
      </CardFooter>
    </Card>
  ))
}
