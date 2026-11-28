import { type Axis, type Datum } from "../types";

/** Обводка линии и её заливка должны использовать одну и ту же позицию внутри категории. */
export function getPrimary<TDatum>(datum: Datum<TDatum>, primaryAxis: Axis<TDatum>): number {
    let primary = primaryAxis.scale(datum.primaryValue) ?? NaN;

    if (primaryAxis.axisFamily === "band") {
        primary += primaryAxis.scale.bandwidth() / 2;
    }

    return primary;
}

/** Конечная координата значения для линии, точек и границы области. */
export function getSecondary<TDatum>(datum: Datum<TDatum>, secondaryAxis: Axis<TDatum>): number {
    if (secondaryAxis.stacked) {
        return secondaryAxis.scale(datum.stackData?.[1] ?? NaN) ?? NaN;
    }

    return secondaryAxis.scale(datum.secondaryValue) ?? NaN;
}
