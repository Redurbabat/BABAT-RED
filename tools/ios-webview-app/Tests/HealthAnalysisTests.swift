import Foundation

@main
struct HealthAnalysisTests {
    static func main() {
        precondition(HealthAnalysis.average([100, nil, 200]) == 150)
        precondition(HealthAnalysis.average([nil, nil]) == nil)
        precondition(HealthAnalysis.average([0, nil]) == 0)
        precondition(HealthAnalysis.average([Double.nan, 400]) == 400)

        precondition(HealthAnalysis.compareSteps(
            earlier: [100, 100, 100], recent: [120, 120, 120]
        ) == .higher(20))
        precondition(HealthAnalysis.compareSteps(
            earlier: [100, 100, 100], recent: [80, 80, 80]
        ) == .lower(20))
        precondition(HealthAnalysis.compareSteps(
            earlier: [100, 100, 100], recent: [100, 100, 100]
        ) == .stable)
        precondition(HealthAnalysis.compareSteps(
            earlier: [nil, 100, nil], recent: [200, 200, 200]
        ) == .insufficientData)
        precondition(HealthAnalysis.compareSteps(
            earlier: [0, 0, 0], recent: [200, 200, 200]
        ) == .noBaseline)

        print("9 HealthAnalysis-Tests bestanden")
    }
}
