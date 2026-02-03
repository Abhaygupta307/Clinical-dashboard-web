import React, { useContext, useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button, Spinner, useToast } from '@monogram/ui'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCircleInfo } from '@fortawesome/pro-regular-svg-icons'
import { setCookie, deleteCookie } from 'cookies-next'
import { PatientContext } from '@/providers/patient-provider'

interface Goal {
  id: string
  description: string
  clinicalPriority: string
}

interface SortableGoalItemProps {
  goal: Goal
  index: number
}

const SortableGoalItem = ({ goal, index }: SortableGoalItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: goal.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`pr-4 border border-border-secondary rounded-[4px] mb-2 flex items-center gap-2 cursor-grab active:cursor-grabbing bg-white-smoke hover:shadow-md transition-shadow ${
        isDragging
          ? 'shadow-lg z-50 bg-blue-50 border-blue-300'
          : 'hover:bg-gray-50'
      }`}
    >
      <div className="text-gray-400 min-w-[30px] flex items-center justify-center text-lg py-[18px] leading-none select-none border-r border-solid border-border-secondary">
        <img
          className=""
          src={'/images/grip-dots-vertical-solid.svg'}
          width={8}
          height={13}
          alt="page warning image"
        />
      </div>
      <div className="flex-1 text-[14px] text-neutral-dark flex justify-between">
        {goal.description}{' '}
        <span className="w-[20px] h-[20px] flex items-center justify-center rounded-full leading-1 bg-site-neutral ">
          {goal.clinicalPriority}
        </span>
      </div>
    </div>
  )
}

interface ReorderGoalPrioritiesProps {
  goals: Goal[]
  onCancel: () => void
  isLoading?: boolean
}

const ReorderGoalPriorities: React.FC<ReorderGoalPrioritiesProps> = ({
  goals,
  onCancel,
  isLoading,
}) => {
  const [activeGoals, setActiveGoals] = useState<Goal[]>(goals)
  const { careGoalRefresh } = useContext(PatientContext)
  const { toast } = useToast()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (active.id !== over?.id) {
      setActiveGoals((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over?.id)
        const reordered = arrayMove(items, oldIndex, newIndex)
        return reordered
      })
    }
  }
  const SaveGoalPriorities = async () => {
    const goalIds = activeGoals.map(({ id }) => id)
    deleteCookie('careGoalsId')
    setCookie('careGoalsId', JSON.stringify(goalIds))
    toast({
      description: 'Goal order saved successfully',
      variant: 'success',
      className: 'flex justify-start items-start p-4 space-x-2',
      duration: 3000,
    })
    if (careGoalRefresh) {
      setTimeout(() => {
        careGoalRefresh()
      }, 1500)
    }
    onCancel()
  }

  return (
    <div className="p-4">
      {/* Info Card */}
      <div className="w-full border text-card-foreground shadow-sm rounded-[4px] overflow-hidden mb-6">
        <div className="bg-bg-info p-3">
          <FontAwesomeIcon
            icon={faCircleInfo}
            className="w-[12px] h-[12px] text-info-text mr-2"
          />
          <span className="text-info-text font-semibold">Useful info</span>
        </div>
        <div className="px-4 pt-3 pb-4 text-neutral-dark">
          You can drag and drop list items to change the priority order. Items
          at the top will have higher priority.
        </div>
      </div>

      {activeGoals.length === 0 ? (
        <div className="text-center py-8 text-neutral-secondary">
          No active goals available for reordering.
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={activeGoals.map((goal) => goal.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2 bg-site-neutral py-6 px-3 rounded-[4px]">
              {activeGoals.map((goal, index) => (
                <SortableGoalItem key={goal.id} goal={goal} index={index} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <div className="mt-6 flex items-center gap-4">
        <Button
          variant="primary"
          className="rounded-[8px] px-[12px] py-[6px] relative"
          onClick={SaveGoalPriorities}
          disabled={isLoading}
        >
          {isLoading && <Spinner className="w-4 h-4 absolute fill-white" />}
          <span className={isLoading ? 'opacity-0' : 'opacity-100'}>
            Save changes
          </span>
        </Button>
        <Button
          onClick={onCancel}
          variant="outline"
          className="rounded-[8px] px-[12px] py-[6px]"
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}

export default ReorderGoalPriorities
