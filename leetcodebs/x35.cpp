#include <bits/stdc++.h>
using namespace std;
class Solution {
public:
    int search(vector<int>& nums, int target) {
        auto found = lower_bound(nums.begin(), nums.end(), target);
        if (found == nums.end() || *found != target) {
            return -1;
        }
        return *found;
    }
};
int main() {
    cout << "a" << endl;
    return 0;
}