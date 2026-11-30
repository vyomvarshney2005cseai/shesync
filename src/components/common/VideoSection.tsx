import React from 'react';
import { View } from 'react-native';
import { SectionHeader } from '@/components/common/ui';
import { VideoShelf, type ShelfVideo } from '@/components/common/VideoShelf';

/** A titled video shelf for the Move and Mind tabs. */
export function VideoSection({
  title,
  subtitle,
  videos,
  categories,
  searches,
}: {
  title: string;
  subtitle?: string;
  videos: ShelfVideo[];
  categories: { id: string; label: string }[];
  searches?: { label: string; query: string }[];
}) {
  return (
    <View style={{ marginTop: 8 }}>
      <SectionHeader title={title} subtitle={subtitle} />
      <VideoShelf videos={videos} categories={categories} searches={searches} initialCount={4} />
    </View>
  );
}
