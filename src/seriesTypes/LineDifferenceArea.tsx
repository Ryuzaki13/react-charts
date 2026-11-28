import { area } from "d3-shape";
import React from "react";

import { type Axis, type AxisLinear, type Datum, type LineDifferenceFill, type Series } from "../types";
import { monotoneX } from "../utils/curveMonotone";
import { getPrimary, getSecondary } from "./lineCoordinates";

type LineDifferenceAreaProps<TDatum> = {
    primaryAxis: Axis<TDatum>;
    secondaryAxis: AxisLinear<TDatum>;
    series: Series<TDatum>[];
    fill: LineDifferenceFill;
    width: number;
    height: number;
};

/**
 * Пересекает области по разные стороны двух кривых. SVG обрезает их по фактическим
 * пересечениям даже при сглаживании, разных наборах дат и пропусках внутри серии.
 */
export function LineDifferenceArea<TDatum>({
    primaryAxis,
    secondaryAxis,
    series,
    fill,
    width,
    height,
}: LineDifferenceAreaProps<TDatum>) {
    const id = React.useId();
    const compared = series.find(item => item.id === fill.seriesId);
    const reference = series.find(item => item.id === fill.referenceSeriesId);

    // Движение курсора меняет фокус серий, но не геометрию их пересечения.
    const paths = React.useMemo(() => {
        if (!compared || !reference || compared === reference) return undefined;

        const x = (datum: Datum<TDatum>) => getPrimary(datum, primaryAxis);
        const y = (datum: Datum<TDatum>) => getSecondary(datum, secondaryAxis);
        const outline = area<Datum<TDatum>>()
            .defined(datum => Number.isFinite(x(datum)) && Number.isFinite(y(datum)))
            .x(x)
            .y1(y)
            .curve(secondaryAxis.curve ?? monotoneX);

        outline.y0(height);
        const belowCompared = outline(compared.datums);
        const belowReference = outline(reference.datums);

        outline.y0(0);
        const aboveCompared = outline(compared.datums);
        const aboveReference = outline(reference.datums);
        if (!belowCompared || !belowReference || !aboveCompared || !aboveReference) return undefined;

        return { belowCompared, belowReference, aboveCompared, aboveReference };
    }, [compared, reference, primaryAxis, secondaryAxis, height]);

    if (!paths) return null;

    const aboveId = `${id}-above`;
    const belowId = `${id}-below`;

    return (
        <svg width={width} height={height} overflow="hidden" pointerEvents="none" aria-hidden="true">
            <defs>
                <clipPath id={aboveId}>
                    <path d={paths.aboveReference} />
                </clipPath>
                <clipPath id={belowId}>
                    <path d={paths.belowReference} />
                </clipPath>
            </defs>
            <path
                d={paths.belowCompared}
                clipPath={`url(#${aboveId})`}
                fill={secondaryAxis.invert ? fill.negativeColor : fill.positiveColor}
            />
            <path
                d={paths.aboveCompared}
                clipPath={`url(#${belowId})`}
                fill={secondaryAxis.invert ? fill.positiveColor : fill.negativeColor}
            />
        </svg>
    );
}
