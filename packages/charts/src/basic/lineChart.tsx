/** @jsxRuntime automatic */
/** @jsxImportSource #jsx */
import { axisOf, colorsOf, fromZero, valuesOf } from '../shared/data';
import { Frame, type ChartProps } from '../shared/frame';
import { Dots, Lines } from '../shared/lines';

export type LineChartProps = ChartProps & {
  /** A light fill from each line down to zero. Best with one series: fills of several hide each other. */
  area?: boolean;
};

/**
 * How numbers change along an order, most often time: one line for each series. A row without a
 * number for a series leaves a gap in its line.
 *
 * The numbers of all series show for the place the pointer is at. They are always in the table below,
 * which is also what screen readers get.
 */
export function LineChart({ area = false, min, max, ...props }: LineChartProps) {
  const { data, series } = props;
  const values = valuesOf(data, series);
  const colors = colorsOf(series);
  const scale = axisOf(values.map(fromZero), { min, max, marks: props.marks });
  const lines = { values, series, colors, scale };
  return (
    <Frame
      {...props}
      scale={scale}
      mark="line"
      under={<Lines {...lines} hasArea={area} />}
      renderColumn={(row) => <Dots {...lines} row={row} />}
    />
  );
}
