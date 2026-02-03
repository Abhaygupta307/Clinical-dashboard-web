# TODO: Replace @monogram/ui with RadixUI

## Files to Update
- src/components/biometric-results-column/index.tsx
- src/components/collapsible-header/index.tsx
- src/components/medications/column.tsx
- src/components/sections/clinical-intervention.tsx
- src/components/sections/care-plan-approval.tsx (in progress)
- src/components/sections/completed-health-encounter.tsx
- src/components/sections/labs-vitals.tsx
- src/components/sections/medication-list.tsx
- src/components/sections/medications.tsx
- src/components/sections/open-tasks.tsx
- src/components/sections/next-scheduled-visit.tsx
- src/components/sections/patient-detail-header.tsx
- src/components/sections/athena-orders.tsx
- src/components/sections/patient-information.tsx
- src/components/searchbar/index.tsx
- src/components/sections/_section-components/assessment-section.tsx
- src/components/sections/_section-components/care-goals.tsx
- src/components/sections/_section-components/add-care-goals.tsx
- src/components/sections/_section-components/complete-visit.tsx
- src/components/sections/_section-components/clinical-note.tsx
- src/components/sections/_section-components/external-visit-section.tsx
- src/components/sections/_section-components/goal-steps.tsx
- src/components/sections/_section-components/import-section.tsx
- src/components/sections/_section-components/review-labs.tsx
- src/components/patient-info-content/care-team.tsx
- src/components/sections/_section-components/right-section.tsx
- src/components/sections/_section-components/schedule-visit-section.tsx
- src/components/patient-info-content/medication-data.tsx
- src/components/sections/_section-components/skeleton-card.tsx
- src/components/sections/_section-components/steps-table-column.tsx
- src/components/sections/_section-components/submit-careplan-old.tsx
- src/components/sections/_section-components/save-workplan.tsx
- src/components/sections/_section-components/submit-careplan.tsx
- src/components/patient-info-content/comorbidities-data.tsx
- src/components/sections/_section-components/submit-workplan.tsx
- src/components/sections/_section-components/visit-action.tsx
- src/components/sections/_section-components/update-sdoh.tsx
- src/components/pages/cigna-confirmation/index.tsx
- src/components/placeholder.tsx
- src/components/patient-info-content/patient-data.tsx

## Components to Replace
- Dialog -> @radix-ui/react-dialog
- Tooltip -> @radix-ui/react-tooltip
- Tabs -> @radix-ui/react-tabs
- Drawer -> @radix-ui/react-dialog (or @radix-ui/react-sheet)
- CardContainer -> div or custom
- GeneralDataTable -> custom table
- HintComponent -> custom
- CardBanner -> custom
- SelectBox -> @radix-ui/react-select
- DatePicker -> @radix-ui/react-select or custom
- Input -> custom or @radix-ui/react-slot
- Textarea -> custom
- Checkbox -> @radix-ui/react-checkbox
- Button -> custom (already exists)
- Badge -> custom
- Chip -> custom
- Spinner -> custom

## Steps
1. Update imports to use RadixUI components
2. Adjust usage to match RadixUI API
3. Remove @monogram/ui dependencies
4. Test functionality

## Progress
- Started with src/components/sections/care-plan-approval.tsx
