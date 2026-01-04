// src/app/pages/my-budget/components/ProjectionChart.tsx

import { Card, Paper, Text, Group, Box, Title, Flex } from '@mantine/core';
import { LineChart } from '@mantine/charts';
import { useBudget } from '../useBudget';
import dayjs from 'dayjs';

interface LegendPayloadItem {
  value: string;
  color: string;
}

interface LegendProps {
  payload?: readonly LegendPayloadItem[];
}

export function ProjectionChart() {
  const { projectionData, chartSeries } = useBudget();

  const formattedData = projectionData.map((point) => ({
    ...point,
    date: dayjs(point.date).format('MMM D'),
  }));

  const renderLegend = (props: LegendProps) => {
    const { payload } = props;
    if (!payload) return null;

    return (
      <Flex justify="center" align="center" gap="xl" style={{ paddingTop: '20px' }}>
        {payload.map((entry) => (
          <Flex key={entry.value} align="center" gap="xs">
            <Box w={10} h={10} bg={entry.color} style={{ borderRadius: '50%' }} />
            <Text size="sm">{entry.value}</Text>
          </Flex>
        ))}
      </Flex>
    );
  };

  return (
    <>
      <Title order={3} mb="md">
        Daily Cash Flow Projection
      </Title>
      <Card withBorder shadow="sm" p="lg" radius="md">
        <LineChart
          h="80vh"
          data={formattedData}
          dataKey="date"
          series={chartSeries}
          curveType="linear"
          withLegend
          withXAxis
          withYAxis
          withTooltip
          unit="$"
          strokeWidth={2}
          dotProps={{ r: 0 }}
          gridAxis="xy"
          valueFormatter={(value: number) =>
            `$${value.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`
          }
          yAxisProps={{ width: 110, tickMargin: 15 }}
          xAxisProps={{
            angle: -45,
            textAnchor: 'end',
            height: 80,
            interval: Math.floor(formattedData.length / 10) || 1,
          }}
          tooltipProps={{
            content: ({ label, payload }) => {
              if (!payload || payload.length === 0 || label == null) return null;

              interface TooltipPayloadItem {
                name: string;
                value: number;
                color: string;
              }

              return (
                <Paper px="md" py="sm" withBorder shadow="md" radius="md">
                  <Text fw={600} size="sm" mb={8}>
                    {label}
                  </Text>
                  {(payload as TooltipPayloadItem[]).map((item) => (
                    <Group key={item.name} gap="xs" align="center" wrap="nowrap">
                      <Box w={10} h={10} bg={item.color} style={{ borderRadius: '50%' }} />
                      <Text size="sm">
                        {item.name}: $
                        {Number(item.value).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </Text>
                    </Group>
                  ))}
                </Paper>
              );
            },
          }}
          legendProps={{
            verticalAlign: 'bottom',
            height: 50,
            // @ts-expect-error
            content: renderLegend,
          }}
        />
      </Card>
    </>
  );
}
