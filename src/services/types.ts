import {
  UseQueryOptions as _UseQueryOptions,
  UseMutationOptions as _UseMutationOptions,
} from '@tanstack/react-query'

export type UseQueryOptions<TResponse, TError, TData> = Omit<
  _UseQueryOptions<TResponse, TError, TData>,
  'queryKey' | 'queryFn' | 'queryKeyHash' | 'queryKeyHashFn'
>

export type UseMutationOptions<TResponse, TError, TVars> = Omit<
  _UseMutationOptions<TResponse, TError, TVars>,
  'mutationKey' | 'mutationFn'
>
