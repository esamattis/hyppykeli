/** Browser-side test code keeps its probes and recorded events on window. */
interface Window {
    [probe: string]: any;
}
