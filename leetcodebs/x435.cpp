//
// Created by Administrator on 2026/12/23.
//
#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int eraseOverlapIntervals(vector<vector<int>>& intervals) {
        sort(intervals.begin(), intervals.end(), [](auto &a, auto &b)->bool {
            return a[1] < b[1] || (a[1] == b[1] && a[0] < b[0]);
        });
        int lastEnd = -60000;
        int maxCnt = 0;
        for (auto &per : intervals) {
            if (lastEnd <= per[0]) {
                lastEnd = per[1];
                maxCnt++;
            }
        }
        return intervals.size() - maxCnt;
    }
};