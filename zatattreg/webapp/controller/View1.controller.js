sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/m/Dialog",
  "sap/m/Label",
  "sap/m/Text",
  "sap/m/TextArea",
  "sap/m/Button",
  "sap/m/library",
  "sap/m/MessageBox",
  "sap/m/MessageToast",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator"

],
  /**
   * @param {typeof sap.ui.core.mvc.Controller} Controller
   */
  function (Controller, Dialog, Label, Text, TextArea, Button, MobileLibrary, MessageBox, MessageToast, Filter, FilterOperator) {
    "use strict";
    var sPernr, sCadre;
    return Controller.extend("zatattreg.controller.View1", {
      onInit: function () {
        this.oServiceModl = this.getOwnerComponent().getModel();
        this.oDataModel = this.getOwnerComponent().getModel();
        var oAttendanceModel = new sap.ui.model.json.JSONModel([]);
        this.getView().setModel(oAttendanceModel, "oAttendanceModel");
        var oAttendanceListModel = new sap.ui.model.json.JSONModel([]);
        this.getView().setModel(oAttendanceListModel, "oAttendanceListModel");
        this.getView().getModel("oAttendanceModel").setProperty("/visible", false);
        this.getView().getModel("oAttendanceModel").setProperty("/Attendancevisible", true);
        this.getView().getModel("oAttendanceModel").setProperty("/EmpPf", true);

      },

      //Changes (03-05-2025)

      onDateChange: function (oEvent) {


        var selectedDate = oEvent.getSource().getDateValue();
        if (selectedDate) {


          var datePicker = this.getView().byId("idsysDate");
          datePicker.$().find("input").attr("readonly", true);


          datePicker.$().find("input").on("keydown", function (e) {
            e.preventDefault();
          });
        }


      },

      onAfterRendering: function () {
        //blockage of using this app on public url over Desktop
        var url = window.location.href.split('#')[0];
        if (url.includes("bomstaffhrms.bankofmaharashtra.bank.in") || url.includes("testbomhrms.bankofmaharashtra.bank.in")) {
          sap.m.MessageBox.error("Application can only be accessible within BOM network !", {
            title: "Error",
          });
          this.getView().byId("idApprove").setVisible(false);
          this.getView().byId("idAttendanceReport").setVisible(false);
          this.getView().byId("idGetAttendance").setVisible(false);
          return;
        }
        this.getView().byId("idBranch").setEditable(false);
        // if (sap.ushell) {
        var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
        sPernr = fnGetuser.substring(2, 7);
        // // }
        // else {
        // var value = "30780";
        //   // var value = "35572";
        // }
        // sPernr = "19511";

        var Ouser = "";
        this.getView().getModel().read("/APP_HEADERSet(Pernr='" + sPernr + "',OtherPernr='" + Ouser + "')", {
          success: function (oData, response) {
            this.getView().byId("idEmpApptext").setText("Name :" + oData.Ename);
            this.getView().getModel("oAttendanceModel").setProperty("/Pernr", Number(oData.Pernr).toString());
            this.getView().byId("idempAppId").setText("PF Number:" + Number(oData.Pernr).toString());
            this.getView().byId("idBankBranchCode").setText(oData.ZbranchText + " (" + oData.Branch + ")");
            this.getView().byId("idDesignation").setText(oData.CadreText + " (" + oData.Cadre + ")");
          }.bind(this),
          error: (this._fBackEndInvocationError)
        });
        var date = new Date();
        this.getView().byId("idsysDate").setMinDate(date);
        var backDate = new Date();
        // backDate.setDate(date.getDate() - 5);
        backDate.setDate(date.getDate() - 180);
        this.getView().byId("idsysDate").setMaxDate(backDate);
        this.byId("idsysDate").setInitialFocusedDateValue(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
        var filters = [];
        filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
        this.getView().getModel().read("/ZHR_ATTAPPROVERSet", {
          filters: filters,
          success: function (oData, response) {
            // debugger;
            this.getView().getModel("oAttendanceListModel").setData(oData.results);
          }.bind(this),
          error: (this._fBackEndInvocationError)
        });
      },

      //Error call fn
      _fBackEndInvocationError: function (oData, response) {
        var sMsg;
        try {
          if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
          } else {
            sMsg = oData.responseText;
          }
        } catch (error) {
          sMsg = oData.responseText;
        }
        sap.m.MessageBox.error(sMsg);
      },

      dateForSap: function (date) {
        var t = new Date(date);
        var s = t.getUTCHours();
        var i = t.getUTCMinutes() + 1;
        var a = t.getUTCSeconds() + 1;
        var r = "";
        var n = "";
        var o = "";
        var d = "";
        var l = "";
        var g = "";
        n = t.getFullYear();
        o = t.getMonth();
        d = t.getDate();
        if (o < 10) {
          l = +o + 1;
          if (l < 10) {
            l = "0" + l
          }
        } else l = "" + (+o + 1);
        if (d < 10) g = "0" + d;
        else g = "" + d; r = n + "-" + l + "-" + g;
        var c = r + "T" + s + ":" + i + ":" + a;
        return c
      },

      onPressSubmit: function () {
        var time = this.getView().byId("idsystime").getValue();
        if (time) {
          time = time.substring(0, 2) + ":" + time.substring(2, 4) + ":" + time.substring(4, 6);
          var name = this.getView().byId("idEname").getValue();
          var pernr = this.getView().byId("idEmployeeid").getValue();
          var branch = this.getView().byId("idBranch").getValue();
          if (this.getView().byId("idDeputationcheck").getSelected()) {
            var deputation = "YES";
          } else {
            var deputation = "NO";
          }
          var comments = this.getView().byId("idComments").getValue();
          var attendance = this.getView().byId("idAttendance").getSelectedKey();
          if (attendance == "Present") {
            var StartDate = this.getView().byId("idstartDate").getDateValue();
            var EndDate = this.getView().byId("idendDate").getDateValue();
          }
          else {
            var StartDate = this.dateForSap(this.getView().byId("idstartDate").getDateValue());
            var EndDate = this.dateForSap(this.getView().byId("idendDate").getDateValue());
          }
          var date = this.getView().byId("idsysDate").getValue();
          date = date.substring(6, 10) + date.substring(3, 5) + date.substring(0, 2);
          var type = this.getView().byId("idAttendanceType").getSelectedKey();
          var entry = {
            "Pernr": "",
            "Otherpernr": pernr,
            "Workdate": date,
            "Branchcode": branch,
            "Zzone": "",
            "Cadre": "",
            "Zbranchtext": "",
            "Zzonetext": "",
            "Cadretext": "",
            "Deputation": deputation,
            "Attendance": attendance,
            "P10in": time,
            "Alttype": type,
            "Ucomments": comments,
            "Ename": name,
            "StartDate": StartDate,
            "EndDate": EndDate
          };
          if (attendance == "Absent" && (this.getView().byId("idAttendanceType").getSelectedKey() == "" || this.getView().byId("idstartDate").getDateValue() == null || this.getView().byId("idendDate").getDateValue() == null)) {
            sap.m.MessageBox.error("Type, Start Date and End Date are mandatory while submitting 'Absent' request!");
            return;
          } else {
            this.getView().getModel().create("/APPROVE_HEADSet", entry, {
              success: function (oData, response) {
                sap.m.MessageBox.show("Attendance has been submitted successfully");
                this.refreshRegister();
              }.bind(this),
              error: function (error, response) {
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                var sMessage = JSON.parse(error.responseText).error.message.value;
                this._MessageBox(sMessage, bCompact);
                // this.refreshRegister();
              }.bind(this)
            });
          }
        } else {
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
          var sMessage = "Please Enter a valid Time";
          this._MessageBox(sMessage, bCompact);
        }
      },
      onSelectDeputation: function (oEvent) {
        if (oEvent.getSource().getSelected()) {
          this.getView().byId("idBranch").setEditable(true);
          this.getView().byId("idAttendanceType").setValue("Deputation");
        } else {
          this.getView().byId("idBranch").setEditable(false);
          this.getView().byId("idAttendanceType").setValue("");
        }
      },
      _MessageBox: function (pMessage, bCompact) {
        MessageBox.error(
          pMessage,
          {
            styleClass: bCompact ? "sapUiSizeCompact" : "",
          }
        );
      },
      _MessageBox1: function (pMessage, bCompact) {
        var that = this;
        MessageBox.warning(
          pMessage,
          {
            styleClass: bCompact ? "sapUiSizeCompact" : "",
            onClose: function (sAction) {
              if (sAction === "OK") {
                that.refreshRegister();
              }
            }
          }
        );
      },
      onPressAttendanceReport: function () {
        var oCrossAppNavigaor = sap.ushell.Container.getService("CrossApplicationNavigation");
        oCrossAppNavigaor.isIntentSupported(["MIS-displayAttendance"])
          .done(function (aResponses) { })
          .fail(function () { });
        var hash = (oCrossAppNavigaor && oCrossAppNavigaor.hrefForExternal({
          target: {
            semanticObject: "MIS",
            action: "displayAttendance"
          }
        }));

        var url = window.location.href.split('#')[0] + hash;
        sap.m.URLHelper.redirect(url, true);
      },

      onChangeType: function (oEvent) {
        var value = oEvent.getSource().getSelectedKey();
        if (value === "DEPUTATION") {
          this.getView().byId("idDeputationcheck").setSelected(true);
          this.getView().byId("idBranch").setEditable(true);
          this.getView().byId("idDeputationcheck").setVisible(true);
        } else {
          this.getView().byId("idDeputationcheck").setSelected(false);
          this.getView().byId("idBranch").setEditable(false);
          this.getView().byId("idDeputationcheck").setVisible(false);

        }
      },
      onGetAttendance: function (oEvent) {
        var oUser = this.getView().byId("idEmployeeid").getValue();
        if (oUser) {
          var date = this.getView().byId("idsysDate").getValue();
          if (date) {
            //changes (03-05-25)     
            var currentDate = new Date();
            var inputDate = new Date(date.substring(6, 10) + '-' + date.substring(3, 5) + '-' + date.substring(0, 2));
            if (inputDate > currentDate) {

              sap.m.MessageToast.show("You can't enter a future date. Kindly select the exact date.");


              this.getView().byId("idsysDate").setValue("");
              return;
            }


            this.getView().getModel("oAttendanceModel").setProperty("/Attendancevisible", false);
            this.getView().getModel("oAttendanceModel").setProperty("/visible", true);
            // if (sap.ushell) {
            // var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
            // var value = fnGetuser.substring(2, 7);
            // }
            // else {
            //   var value = "30780";
            //   // var value = "35572";
            // }
            // var value = "30780";

            var oDateFormat = sap.ui.core.format.DateFormat.getDateInstance({
              pattern: "yyyyMMdd"
            });
            date = date.substring(6, 10) + date.substring(3, 5) + date.substring(0, 2);
            this.getView().getModel().read("/APPROVE_HEADSet(Pernr='" + sPernr + "',Otherpernr='" + oUser + "',Workdate='" + date + "')", {
              success: function (oData, response) {
                this.getView().byId("idsystime").setValue(oData.P10in);
                this.getView().byId("idstartDate").setValue(oData.StartDate);
                this.getView().byId("idendDate").setValue(oData.EndDate);
                this.getView().byId("idEname").setValue(oData.Ename);
                this.getView().byId("idBranch").setValue(oData.Branchcode);
                this.getView().byId("idAttendance").setSelectedKey(oData.Attendance);
                this.getView().byId("idDesignation").setText(oData.Cadretext + " (" + oData.Cadre + ")");
                this.getView().getModel("oAttendanceModel").setProperty("/EmpPf", false);

                sCadre = oData.Cadre;

                if (oData.Attendance === "Present") {
                  this.getView().getModel("oAttendanceModel").setProperty("/PresentVisible", true);
                  this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisible", false);
                  this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisibleWeekly", false);
                  if (oData.Alttype === "Deputation") {
                    this.getView().byId("idDeputationcheck").setSelected(true);
                    this.getView().byId("idDeputationcheck").setVisible(true);
                  } else {
                    this.getView().byId("idDeputationcheck").setSelected(false);
                    this.getView().byId("idDeputationcheck").setVisible(false);
                  }
                } else {
                  this.getView().getModel("oAttendanceModel").setProperty("/PresentVisible", false);
                  this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisible", true);
                  this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisibleWeekly", true);
                  this.getView().byId("idDeputationcheck").setSelected(false);
                  this.getView().byId("idDeputationcheck").setVisible(false);
                }
                this.getView().byId("idAttendanceType").setSelectedKey(oData.Alttype);
                if (oData.Deputation) {
                  this.getView().byId("idDeputationcheck").setSelected(true);
                }
                this.getView().byId("idComments").setValue(oData.Ucomments);

                //Changes(03-05-25)
                var datePicker = this.getView().byId("idsysDate");
                datePicker.$().find("input").attr("readonly", true);
                datePicker.$().find("input").on("keydown", function (e) {
                  e.preventDefault();
                });


              }.bind(this),
              error: function (error, response) {
                var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
                var sMessage = JSON.parse(error.responseText).error.message.value;
                if ("Request for other can be raised for own branch") {
                  this._MessageBox1(sMessage, bCompact);
                }
                else {
                  this._MessageBox(sMessage, bCompact);
                }
                // this.refreshRegister();
              }.bind(this)
            });
          } else {
            var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
            var sMessage = "Please select the date for which you want to modify/Submit the attendance"
            this._MessageBox(sMessage, bCompact);

          }
        } else {
          var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
          var sMessage = "Please enter the PF No of the employee to modify/Submit the attendance"
          this._MessageBox(sMessage, bCompact);
        }
      },
      onAttendanceChange: function (oEvent) {
        var attendance = oEvent.getSource().getSelectedKey();
        this.getView().byId("idAttendanceType").setSelectedKey("");

        if ((attendance) === "Present") {
          this.getView().getModel("oAttendanceModel").setProperty("/PresentVisible", true);
          this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisible", false);
          this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisibleWeekly", false);
          this.getView().byId("idType").setRequired(false);
          this.getView().byId("idStartDate").setRequired(false);
          this.getView().byId("idEndDate").setRequired(false);
        } else {
          this.getView().byId("idDeputationcheck").setVisible(false);
          this.getView().getModel("oAttendanceModel").setProperty("/PresentVisible", false);
          if (sCadre == "0106") {
            this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisibleWeekly", true);
            this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisible", true);
          }
          else {
            this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisible", true);
            this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisibleWeekly", false);
          }
          // this.getView().getModel("oAttendanceModel").setProperty("/AbsentVisible", true);
          this.getView().byId("idType").setRequired(true);
          this.getView().byId("idStartDate").setRequired(true);
          this.getView().byId("idEndDate").setRequired(true);
        }
      },
      refreshRegister: function () {
        this.getView().getModel("oAttendanceModel").setProperty("/Attendancevisible", true);
        this.getView().getModel("oAttendanceModel").setProperty("/visible", false);
        this.getView().getModel("oAttendanceModel").setProperty("/EmpPf", true);
        this.getView().byId("idEmployeeid").setValue("");
        this.getView().byId("idsysDate").setValue("");
        this.getView().byId("idsystime").setValue("");
        this.getView().byId("idstartDate").setValue("");
        this.getView().byId("idendDate").setValue("");
      },
      onPressCancel: function () {
        this.refreshRegister();
      },
      onPressSwitchUser: function () {
        if (!this._idOpenDialogSwitchUser) {
          this._idOpenDialogSwitchUser = sap.ui.xmlfragment(
            "bom.hrms.attendance.approver.attendanceregisterapprover.fragment.SwitchUser", this);
          this.getView().addDependent(this._idOpenDialogSwitchUser);
        }
        this._idOpenDialogSwitchUser.open();
      },
      onPressOKSwitchUser: function () {
        sOthersPerrn = sap.ui.getCore().byId("idOthersPerrn").getValue();
        if (sOthersPerrn.trim() !== "") {
          this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
          this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
          this._idOpenDialogSwitchUser.close();
          this.resetPageData();
          subType = this.getView().byId("idIllnessTypeSelect").getSelectedKey();
          sap.ui.getCore().byId("idOthersPerrn").setValue("");
        } else {
          sap.m.MessageToast.show("Enter Employee Number")
        }
      },
      onPressCancelSwitchUser: function () {
        sap.ui.getCore().byId("idOthersPerrn").setValue("");
        this._idOpenDialogSwitchUser.close();
      },
      onSelectionIllness: function (oEvent) {
        var selItem = oEvent.getSource().getSelectedItem().getBindingContext().getObject();
        this.array = [];
        this.array.push(selItem);
      },
      onPressApprove: function () {
        var self = this;
        var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
        var oView = self.getView();
        var oDialog = new Dialog({
          title: oResourceBundle.getText("ApproveLeaveRequest"),
          type: 'Message',
          content: [
            new Label({
              text: oResourceBundle.getText("approveConfirmationMessage"),
              labelFor: 'approveDialogTextarea'
            }),
            new TextArea('approveDialogTextarea', {
              width: '100%',
              placeholder: oResourceBundle.getText("optionalNote"),
              maxLength: 250,
              showExceededText: true
            })
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Accept,
            text: oResourceBundle.getText("approve"),
            press: function () {
              self._Comments = sap.ui.getCore().byId('approveDialogTextarea').getValue();
              oDialog.close();
              var itemData = [];
              var selectedItems = this.getView().byId("idApproveList").getSelectedItems();
              var oDataModel = this.getView().getModel();
              oDataModel.setUseBatch(true);
              for (var i = 0; i < selectedItems.length; i++) {
                var data = selectedItems[i].getBindingContext("oAttendanceListModel").getObject();
                if (!data.Deputation) {
                  data.Deputation = "NO";
                }
                // itemData.push(data);
                var obj = {
                  "Deputation": data.Deputation,
                  "Alttype": data.Alttype,
                  "Attendance": data.Attendance,
                  "Branchcode": data.Branchcode,
                  "Ename": data.Ename,
                  "P10in": data.P10in.toString(),
                  "Pernr": data.Pernr,
                  "Statcomment": self._Comments,
                  "Ucomments": data.Ucomments,
                  "Workdate": data.Workdate,
                  "StartDate": data.StartDate,
                  "EndDate": data.EndDate,
                  "Approver": data.Approver,
                  "Createdby": data.Createdby,
                  "Createdon": data.Createdon,
                  "Createdtime": data.Createdtime.toString()
                }
                oDataModel.create("/ZHR_ATTAPPROVERSet", obj, {
                  success: function (oData, response) {
                    sap.m.MessageBox.show("Request(s) has been Approved");
                    // if (sap.ushell) {
                    var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                    var value = fnGetuser.substring(2, 7);
                    // }
                    // else {
                    //   var value = "30780";
                    //   // var value = "35572";
                    // }
                    // var value = "30780";

                    var filters = [];
                    filters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    this.getView().getModel().read("/ZHR_ATTAPPROVERSet", {
                      filters: filters,
                      success: function (oData, response) {
                        this.getView().getModel("oAttendanceListModel").setData(oData.results);
                      }.bind(this),
                      error: (this._fBackEndInvocationError)
                    });
                  }.bind(self),
                  error: function (error) {
                    sap.m.MessageBox.show("Error");
                  }.bind(self)
                });
              }
              oDataModel.submitChanges({
                success: function () {
                }
              });
            }.bind(this),
            error: function (error) {
              sap.m.MessageBox.show("Error");
            }.bind(self)
          }),
          endButton: new Button({
            text: oResourceBundle.getText("cancel"),
            press: function () {
              oDialog.close();
            }
          }),
          afterClose: function () {
            oDialog.destroy();
          }
        });

        oDialog.open();
      },
      onPressReject: function () {
        var self = this;
        var oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
        var oView = self.getView();
        var oDialog = new Dialog({
          title: oResourceBundle.getText("rejecttheLeaveRequest"),
          type: 'Message',
          content: [
            new Label({
              text: oResourceBundle.getText("rejectConfirmationMessage"),
              labelFor: 'rejectDialogTextarea'
            }),
            new TextArea('rejectDialogTextarea', {
              width: '100%',
              placeholder: oResourceBundle.getText("requiredNote"),
              maxLength: 250,
              showExceededText: true
            })
          ],
          beginButton: new Button({
            type: MobileLibrary.ButtonType.Reject,
            text: oResourceBundle.getText("reject"),
            press: function () {
              self._sAprComments = sap.ui.getCore().byId('rejectDialogTextarea').getValue();
              if (self._sAprComments.trim() === "") {
                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("Error");
              } else {
                sap.ui.getCore().byId('rejectDialogTextarea').setValueState("None");
                oDialog.close();
                self.array[0].Status = "0";
                self.array[0].Statcomment = self._sAprComments;
                self.getView().getModel().create("/ZHR_ATTAPPROVERSet", self.array[0], {
                  success: function (oData, response) {
                    sap.m.MessageBox.show("Request has been Rejected");
                  }.bind(self),
                  error: function (error) {
                    sap.m.MessageBox.show("Error");
                  }.bind(self)

                });

              }
            }
          }),
          endButton: new Button({
            text: oResourceBundle.getText("cancel"),
            press: function () {
              oDialog.close();
            }
          }),
          afterClose: function () {
            oDialog.destroy();
          }
        });

        oDialog.open();
      },
      onLiveSearchTable: function (oEvent) {
        var that = this;
        var aFilter = [];
        var orFilter = [];
        var sValue = oEvent.getParameters().newValue.trim();
        // orFilter.push(new sap.ui.model.Filter("Workdate", sap.ui.model.FilterOperator.Contains, sValue));
        orFilter.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.Contains, sValue));
        orFilter.push(new sap.ui.model.Filter("Ename", sap.ui.model.FilterOperator.Contains, sValue));
        //orFilter.push(new sap.ui.model.Filter("RequestedDate", sap.ui.model.FilterOperator.Contains, sValue));
        //  orFilter.push(new sap.ui.model.Filter("AllowType", sap.ui.model.FilterOperator.Contains, sValue));
        aFilter.push(new sap.ui.model.Filter(orFilter, false));
        that.getView().byId("idApproveList").getBinding("items").filter(aFilter);
      },

      onLiveSearchDateTable: function () {
        // debugger;
        var oFilter = [], aFilter1 = [];
        oFilter = new Filter({
          filters: []
        });

        let idDate = this.getView().byId("idSdate").getValue();  //yyyyMMdd

        if (idDate != "") {
          oFilter.aFilters.push(new Filter("Workdate", FilterOperator.EQ, idDate));
        }

        // filter binding
        var oList = this.getView().byId("idApproveList");
        var oBinding = oList.getBinding("items");
        if (oFilter.aFilters.length > 0) {
          oBinding.filter(oFilter.aFilters, false);
        } else {
          oBinding.filter(aFilter1);

        }

      }

    });
  });