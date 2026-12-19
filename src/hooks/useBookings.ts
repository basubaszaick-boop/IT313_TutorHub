import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import {
  fetchBookings,
  createBooking,
  cancelBooking,
  checkInBooking,
} from '../api/bookings';

// Retrieve the current user's bookings
export function useBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: fetchBookings,
    staleTime: 1000 * 30,
  });
}

// Create a booking
export function useBookSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createBooking,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['bookings'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['sessions'],
        }),
      ]);
    },
  });
}

// Cancel a booking
export function useCancelBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelBooking,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['bookings'],
        }),

        queryClient.invalidateQueries({
          queryKey: ['sessions'],
        }),
      ]);
    },
  });
}

// Update booking check-in status
export function useCheckInBooking() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: checkInBooking,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['bookings'],
      });
    },
  });
}