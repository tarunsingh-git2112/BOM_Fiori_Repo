sap.ui.define(
    [
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/core/format/DateFormat",
        "sap/m/MessageBox",
        "sap/m/MessageToast",
        "sap/m/PDFViewer",
        'sap/m/Dialog',
        'sap/m/Button',
        'sap/m/Text',
        "sap/m/library",
    ],

    /**
    * @param {typeof sap.ui.core.mvc.Controller} Controller
    */

    function (Controller, JSONModel, DateFormaty, MessageBox, MobileLibrary, MessageToast, PDFViewer, Dialog, Button, Text) {
        "use strict";
        var ButtonType = MobileLibrary.ButtonType;

        var that, OptGIPHeaderMDL, sum, oDepModel, oDepModel1, OptGIPHistory, oPersonalModel, oPremiumModel, sPernr, sOtherpernr, sReqid, flag, oSelectedkey, count, sSelReqID = "", sSelPernr = "";
        return Controller.extend("zgipapprmar.controller.OptGIP", {
            onInit: function () {
                // IOS Device Submit and Cancel Button handling
                var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

                if (isIOS) {
                    var oToolbar = this.byId("idFooterToolbar");
                    if (oToolbar) {
                        oToolbar.removeAllContent();

                        var oHBox = new sap.m.HBox({
                            justifyContent: "Center",
                            width: "100%",
                            items: [

                                new sap.m.Button({
                                    text: "Submit",
                                    type: "Accept",
                                    id: "idSubmit",
                                    visible: true,
                                    press: this.onPressSubmit.bind(this),
                                    layoutData: new sap.m.FlexItemData({ styleClass: "iosButtonSpacing" })
                                })
                            ]
                        });

                        oToolbar.addContent(oHBox);
                    }
                }


                this.getOwnerComponent().getRouter().getRoute("OptGIP").attachPatternMatched(this._onObjectMatched, this);
            },
            _onObjectMatched: function () {
                that = this;

                ["idGender", "idPolicy", "idSum", "idDepRel1", "idDepGen1"].forEach(function (item, index) {
                    that.getView().byId(item).attachBrowserEvent("keydown", function (e) {
                        if (e.keyCode !== 13) {
                            e.preventDefault();
                        }
                    });
                });

                this.getView().byId("idADOB").setMinDate();
                this.getView().byId("idADOB").setMaxDate(new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()));

                that.getView().byId("idExitFull").setVisible(false);

                //Header Model
                OptGIPHeaderMDL = new JSONModel();
                this.getView().setModel(OptGIPHeaderMDL, "OptGIPHeaderMDL");
                OptGIPHeaderMDL.setSizeLimit("10000");

                this.getView().getModel("OptGIPHeaderMDL").setProperty("/fullScreen", true);
                this.getView().getModel("OptGIPHeaderMDL").setProperty("/exitFullScreen", false);


                // Dependent Model
                oDepModel = new JSONModel();
                this.getView().setModel(oDepModel, "oDepModel");

                oDepModel1 = new JSONModel([]);
                oDepModel1.setData([{
                    "DependentName": "",
                    "Relation": "",
                    "Gender": "",
                    "Birthdate": null,
                    "PhysicalChallenged": ""
                }]);
                this.getView().setModel(oDepModel1, "oDepModel1");

                //Claim History
                var sEmptyUC = [];
                OptGIPHistory = new JSONModel([]);
                OptGIPHistory.setData(sEmptyUC);
                this.getView().setModel(OptGIPHistory, "OptGIPHistory");

                //  Personal details
                oPersonalModel = new JSONModel();
                this.getView().setModel(oPersonalModel, "oPersonalModel");

                // Premium Details
                oPremiumModel = new JSONModel();
                this.getView().setModel(oPremiumModel, "oPremiumModel");

                var fnGetuser = sap.ushell.Container.getService("UserInfo").getUser().getId();
                sPernr = fnGetuser.substring(2, 7);

                //sPernr = "33343";
                //sPernr = "32990";
                sOtherpernr = "";

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                //Displaying Header details
                oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='',PolicyType='')", {
                    urlParameters: {
                        "$expand": "Dependent,History,Claim,Premium"
                    },
                    success: (that._fGetHeaderSuccess),
                    error: (that._fBackEndInvocationError)
                });


                //  Personal details

                var aFilters = [];

                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                oBackEndModel.read("/PerdetailSet", {
                    filters: aFilters,
                    success: (that._fGetPerSuccess),
                    error: (that._fBackEndInvocationError)
                });

                // var dialog = new sap.m.Dialog({
                //     title: 'Information',
                //     type: 'Message',
                //     content: [
                //         new sap.m.Text({ text: "Please Maintain Sufficient Amount." })
                //     ],
                //     endButton: new sap.m.Button({
                //         text: 'Ok',
                //         type: 'Default',
                //         press: function () {
                //             dialog.close();
                //         }
                //     }),
                //     afterClose: function () {
                //         dialog.destroy();
                //     }
                // });

                // dialog.open();
            },

            handleFullScreen: function () {
                var sLayout = "MidColumnFullScreen";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(false);
                that.getView().byId("idExitFull").setVisible(true);
            },

            handleExitFullScreen: function () {
                var sLayout = "TwoColumnsMidExpanded";
                that.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
                that.getView().byId("idFull").setVisible(true);
                that.getView().byId("idExitFull").setVisible(false);
            },

            //close button will appear on mobile device - for master-detail navigation
            handleClose: function () {
                var sLayout = "OneColumn";
                this.getView().getModel("oGlobalModel").setProperty("/Layout", sLayout);
            },


            _fGetHeaderSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("OptGIPHeaderMDL").setData(oData);

                that.getView().getModel("OptGIPHistory").setData(oData.History.results);
                that.getView().getModel("OptGIPHistory").updateBindings();

                count = 0;
                that.getView().getModel("oDepModel").setProperty("/Dependant", "");

            },


            OnchangePolicy: function (oEvent) {

                oSelectedkey = this.getView().byId("idPolicy").getSelectedKey();

                if (!oSelectedkey) {
                    sap.m.MessageBox.error("Please select Policy Type");
                    return;
                }

                if (oSelectedkey == "Self") {
                    that.getView().byId("idObjectPageSubSection2").setVisible(false);
                } else {
                    that.getView().byId("idObjectPageSubSection2").setVisible(true);
                }

                this.getView().byId("idSum").setValue("");
                this.getView().byId("idPremiumInclGST1").setValue("");

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var sPath =
                    "/HeaderSet(Reqid='',Pernr='" +
                    sPernr +
                    "',Otherpernr='" +
                    (sOtherpernr || "") +
                    "',PolicyType='" +
                    oSelectedkey +
                    "')";

                oBackEndModel.read(sPath, {
                    urlParameters: {
                        "$expand": "Dependent,Premium"
                    },
                    success: that._fGetDependentSuccess,
                    error: that._fBackEndInvocationError
                });
            },

            // OnchangePolicy: function (oEvent) {
            //     oSelectedkey = this.getView().byId("idPolicy").getSelectedKey();
            //     // oSelectedItem.getKey();  

            //     if (oSelectedkey == "Self") {
            //         that.getView().byId("idObjectPageSubSection2").setVisible(false);
            //     }
            //     else {
            //         that.getView().byId("idObjectPageSubSection2").setVisible(true);
            //     }


            //     this.getView().byId("idSum").setValue("");
            //     this.getView().byId("idPremiumInclGST1").setValue("");

            //     var oBackEndModel = this.getOwnerComponent().getModel();
            //     sap.ui.core.BusyIndicator.show();

            //     if (sOtherpernr !== "") {
            //         oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='" + sOtherpernr + "',PolicyType='" + oSelectedkey + "')", {
            //             urlParameters: {
            //                 "$expand": "Dependent,Premium"
            //             },
            //             success: (that._fGetDependentSuccess),
            //             error: (that._fBackEndInvocationError)
            //         });
            //     }
            //     else {
            //         oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='',PolicyType='" + oSelectedkey + "')", {
            //             urlParameters: {
            //                 "$expand": "Dependent,Premium"
            //             },
            //             success: (that._fGetDependentSuccess),
            //             error: (that._fBackEndInvocationError)
            //         });
            //     }

            // },

            _fGetDependentSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oDepModel").setData(oData.Dependent.results);
            },

            onSelRow: function (oEvent) {
                var path = oEvent.mParameters.rowIndex;
                var Relation = oEvent.mParameters.rowContext.oModel.oData[path].Relation;
                var tableData = this.getView().getModel("oDepModel").getData();
                var tableItems = this.getView().byId("idDependants").getSelectedIndices();
                if (Relation == "Child") {
                    if (oEvent.oSource.isIndexSelected(path) == true) {
                        count = count + 1;
                        if (count > 2) {
                            var msg = "You can't select more than 2 Childern";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oEvent.oSource.removeSelectionInterval(path, path);
                        }
                    }
                    else {
                        count = count - 1;
                    }
                }

                if (Relation == "Father" || Relation == "Mother") {
                    for (var i = 0; i < tableItems.length; i++) {
                        if (tableData[tableItems[i]].Relation == "Father-in-law" || tableData[i].Relation == "Mother-in-law") {
                            var msg = "You can't select Father - Mother and Father-in-law - Mother-in-law at the same time";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oEvent.oSource.removeSelectionInterval(path, path);
                        }

                    }
                }

                if (Relation == "Father-in-law" || Relation == "Mother-in-law") {
                    for (var i = 0; i < tableItems.length; i++) {
                        if (tableData[tableItems[i]].Relation == "Father" || tableData[i].Relation == "Mother") {
                            var msg = "You can't select Father - Mother and Father-in-law - Mother-in-law at the same time";
                            MessageBox.error(msg, {
                                title: "Error"
                            });
                            oEvent.oSource.removeSelectionInterval(path, path);
                        }

                    }
                }
            },

            onpressselect: function (oEvent) {
                var selected = oEvent.getParameter("selected");
                var relation = oEvent.mParameters.listItem.mAggregations.cells[1].mProperties.value;
                var items = this.getView().byId("idform2").getItems();
                var item = this.getView().getModel("oDepModel").getData();
                var path = oEvent.oSource._aSelectedPaths.length - 1;
                if (oEvent.getParameter("selected")) {
                    var row = oEvent.oSource._aSelectedPaths[path].split("/")[1];
                    if (items[row].getSelected() == true) {
                        if (relation == "Child") {
                            if (count == 2) {
                                var msg = "You can't select more than 2 Childern";
                                MessageBox.error(msg, {
                                    title: "Error"
                                });
                                items[row].setSelected(false);
                            } else {
                                count = count + 1;
                            }
                        }
                    }
                    // if (relation == "Spouse") {
                    //     items[row].setSelected(false);
                    // }
                }
                else {
                    count = count - 1;
                }
                if (relation == "Father" || relation == "Mother") {
                    for (var i = 0; i < item.length; i++) {
                        if (item[i].Relation == "Father-in-law" || item[i].Relation == "Mother-in-law") {
                            if (selected == true) {
                                items[i].setSelected(false);

                            }
                            else {
                                items[i].setSelected(true);
                            }
                        }
                    }
                    var msg = "You can't select Mother-in-Law or Father-in-Law ";
                    MessageBox.error(msg, {
                        title: "Error"
                    });
                }

                if (relation == "Father-in-law" || relation == "Mother-in-law") {
                    for (var i = 0; i < item.length; i++) {
                        if (item[i].Relation == "Father" || item[i].Relation == "Mother") {
                            if (selected == true) {
                                items[i].setSelected(false);
                            }
                            else {
                                items[i].setSelected(true);
                            }
                        }
                    }
                    var msg = "You can't select Mother or Father ";
                    MessageBox.error(msg, {
                        title: "Error"
                    });
                }
            },

            InsDetchange: function () {
                // Premium Details
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                var PolicyType = this.getView().getModel("OptGIPHeaderMDL").getProperty("/PolicyType");
                var SumInsured = this.getView().getModel("OptGIPHeaderMDL").getProperty("/SumInsured");
                sum = parseFloat(SumInsured).toFixed(3);

                if (sOtherpernr !== "") {
                    if (flag == "X") {
                        oBackEndModel.read("/PremiumSet(Pernr='" + sOtherpernr + "',OtherPernr='',SumInsured=" + sum + ",PolicyType='" + PolicyType + "',Zflag='X')", {
                            success: (that._fGetPreSuccess),
                            error: (that._fBackEndInvocationError)
                        });

                    } else if (flag == "Y") {
                        oBackEndModel.read("/PremiumSet(Pernr='" + sOtherpernr + "',OtherPernr='',SumInsured=" + sum + ",PolicyType='" + PolicyType + "',Zflag='')", {
                            success: (that._fGetPreSuccess),
                            error: (that._fBackEndInvocationError)
                        });
                    }

                }
                else {
                    oBackEndModel.read("/PremiumSet(Pernr='" + sPernr + "',OtherPernr='" + sOtherpernr + "',SumInsured=" + sum + ",PolicyType='" + PolicyType + "',Zflag='')", {
                        success: (that._fGetPreSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },



            _fGetPerSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("oPersonalModel").setData(oData.results[0]);
                that.getView().getModel("oPersonalModel").updateBindings();

            },

            _fGetPreSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("oPremiumModel").setData(oData);
                that.getView().getModel("oPremiumModel").updateBindings();

                // that.getView().getModel("oPremiumModel").setProperty("/TypeCode",TypeCode);
            },
            _fBackEndInvocationError: function (oError) {

                sap.ui.core.BusyIndicator.hide();

                var sMsg = "Backend Error";

                try {

                    var oResponse = JSON.parse(oError.responseText);

                    if (
                        oResponse.error &&
                        oResponse.error.innererror &&
                        oResponse.error.innererror.errordetails &&
                        oResponse.error.innererror.errordetails.length > 0
                    ) {

                        sMsg = oResponse.error.innererror.errordetails[0].message;

                    } else if (
                        oResponse.error &&
                        oResponse.error.message
                    ) {

                        sMsg = oResponse.error.message.value || oResponse.error.message;
                    }

                } catch (e) {

                    if (oError.responseText) {

                        var parser = new DOMParser();
                        var xmlDoc = parser.parseFromString(
                            oError.responseText,
                            "text/xml"
                        );

                        var msgNode = xmlDoc.getElementsByTagName("message");

                        if (msgNode.length > 0) {
                            sMsg = msgNode[0].textContent;
                        } else {
                            sMsg = oError.responseText;
                        }
                    }
                }

                sap.m.MessageBox.error(sMsg);
            },

            // _fBackEndInvocationError: function (oData, response) {
            //     sap.ui.core.BusyIndicator.hide();
            //     var sMsg;
            //     if (JSON.parse(oData.responseText).error.innererror.errordetails.length > 0) {
            //         sMsg = JSON.parse(oData.responseText).error.innererror.errordetails[0].message;
            //     } else {
            //         sMsg = oData.responseText;
            //     }
            //     sap.m.MessageBox.error(sMsg);
            // },


            // Switch section

            onChangeSection: function (oEvent) {

                //hide Cancel History Button
                this.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().byId("idHistoryTable").removeSelections();

                // var oTitle = oEvent.getParameters().section._sInternalTitle;

                var oTitle = oEvent.mParameters.section.mProperties.title;

                if (oTitle == "Opt GIP" || oTitle == "OPT GIP") {
                    this.getView().byId("idSubmit").setVisible(true);
                    this.getView().byId("idFooterToolbar").setVisible(true);

                }
                if (oTitle == "OPT History" || oTitle == "OPT HISTORY") {
                    this.getView().byId("idSubmit").setVisible(false);
                    this.getView().byId("idFooterToolbar").setVisible(false);

                    var tmp = "";
                    if (sOtherpernr != "") {
                        var oBackEndModel = this.getOwnerComponent().getModel();
                        sap.ui.core.BusyIndicator.show();

                        oBackEndModel.read("/HeaderSet(Reqid='" + tmp + "',Pernr='" + sOtherpernr + "',Otherpernr='',PolicyType='" + oSelectedkey + "')", {
                            urlParameters: {
                                "$expand": "Dependent,History,Claim,Premium"
                            },
                            success: (that._fGetHeaderSuccess),
                            error: (that._fBackEndInvocationError)
                        });
                    } else {
                        var oBackEndModel = this.getOwnerComponent().getModel();
                        sap.ui.core.BusyIndicator.show();
                        var tmp = "";
                        oBackEndModel.read("/HeaderSet(Reqid='" + tmp + "',Pernr='" + sPernr + "',Otherpernr='',PolicyType='" + oSelectedkey + "')", {
                            urlParameters: {
                                "$expand": "Dependent,History,Claim,Premium"
                            },
                            success: (that._fGetHeaderSuccess),
                            error: (that._fBackEndInvocationError)
                        });
                    }
                }
            },

            //validate create Request form
            onCreateReqValidate: function () {
                var ValidateFlag = true;

                ["idPolicy", "idSum", "idmobile"].every(function (item) {
                    if (that.getView().byId(item).getValue() == null ||
                        that.getView().byId(item).getValue() == "") {
                        that.getView().byId(item).setValueState("Error");
                        var msg = "Please enter all mandatory fields to submit the request";
                        sap.m.MessageBox.error(msg, {
                            title: "Error"
                        });
                        ValidateFlag = false;
                        return false;
                    }
                    else {
                        return true;
                    }
                });

                this.getView().getModel("OptGIPHeaderMDL").setProperty("/ValidateFlag", ValidateFlag);
            },

            OnChangeMob: function (oEvent) {
                var num = oEvent.getSource().getValue().length;
                if (num > 10) {
                    var msg = "Please enter Mobile Number with 10 digits";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                    this.getView().byId("idmobile").setValue("");
                    this.getView().byId("idmobile").setValueState("Error");
                }
                else {
                    this.getView().byId("idmobile").setValueState("None");
                }
            },

            OnChangeEmail: function (oEvent) {
                var email = oEvent.getSource().getValue();
                var mailregex = /^\w+[\w-+\.]*\@\w+([-\.]\w+)*\.[a-zA-Z]{2,}$/;
                if (!email.match(mailregex)) {
                    var msg = "Please enter Valid email I'd";
                    sap.m.MessageBox.error(msg, {
                        title: "Error"
                    });
                    this.getView().byId("idmail").setValue("");
                }
            },

            // Submit Button

            onPressSubmit: function () {
                this.onCreateReqValidate();

                if (this.getView().getModel("OptGIPHeaderMDL").getProperty("/ValidateFlag")) {

                    that.getView().getModel("OptGIPHeaderMDL").setProperty("/SubmitEnable", false);
                    var oGIPData = {};


                    //Req ID
                    var oDatTime1 = new Date();
                    var oFormatDate = sap.ui.core.format.DateFormat.getDateTimeInstance({
                        pattern: "yyyyMMddHHmmss",
                    });

                    var oDatTime = oFormatDate.format(oDatTime1);

                    if (sOtherpernr !== "") { //otherPernr
                        sReqid = "GIP" + oDatTime + sOtherpernr;

                    } else { //pernr
                        sReqid = "GIP" + oDatTime + sPernr;
                    }

                    // Header Data
                    oGIPData.Reqid = sReqid;
                    if (sOtherpernr !== "") { //otherPernr
                        oGIPData.Pernr = sOtherpernr;
                    } else { //pernr
                        oGIPData.Pernr = sPernr;
                    }

                    // oGIPData.Pernr = sPernr;
                    // oGIPData.Otherpernr = sOtherpernr;
                    oGIPData.Name = this.getView().getModel("OptGIPHeaderMDL").getProperty("/Name");
                    oGIPData.CadreDesc = this.getView().getModel("OptGIPHeaderMDL").getProperty("/CadreDesc");
                    oGIPData.ZoneName = this.getView().getModel("OptGIPHeaderMDL").getProperty("/ZoneName");
                    oGIPData.BranchName = this.getView().getModel("OptGIPHeaderMDL").getProperty("/BranchName");
                    oGIPData.Zposition = this.getView().getModel("OptGIPHeaderMDL").getProperty("/Zposition");
                    oGIPData.Doj = this.getView().getModel("OptGIPHeaderMDL").getProperty("/Doj");
                    // oGIPData.ClaimDate = this.getView().getModel("OptGIPHeaderMDL").getProperty("/ClaimDate");
                    oGIPData.PolicyType = this.getView().getModel("OptGIPHeaderMDL").getProperty("/PolicyType");
                    oGIPData.SumInsured = sum;
                    oGIPData.Zyear = this.getView().getModel("OptGIPHeaderMDL").getProperty("/Zyear");
                    oGIPData.AccountNo = this.getView().getModel("OptGIPHeaderMDL").getProperty("/AccountNo");
                    oGIPData.ClaimType = this.getView().getModel("OptGIPHeaderMDL").getProperty("/ClaimType");
                    oGIPData.ReqBypernr = this.getView().getModel("OptGIPHeaderMDL").getProperty("/ReqBypernr");
                    oGIPData.PremiumIncgst = this.getView().getModel("oPremiumModel").getProperty("/PremAmt");
                    oGIPData.PersMobile = this.getView().getModel("OptGIPHeaderMDL").getProperty("/PersMobile");
                    oGIPData.PersEmail = this.getView().getModel("OptGIPHeaderMDL").getProperty("/PersEmail");
                    oGIPData.Address = this.getView().getModel("OptGIPHeaderMDL").getProperty("/Address");
                    oGIPData.Zflag = this.getView().getModel("OptGIPHeaderMDL").getProperty("/Zflag");
                    oGIPData.AppGender = this.getView().getModel("OptGIPHeaderMDL").getProperty("/AppGender");
                    if (this.getView().getModel("OptGIPHeaderMDL").getProperty("/AppDob") == undefined) {
                        oGIPData.AppDob = null;
                    }
                    else {
                        oGIPData.AppDob = this.getView().getModel("OptGIPHeaderMDL").getProperty("/AppDob");
                    }
                    oGIPData.ApplName = this.getView().getModel("OptGIPHeaderMDL").getProperty("/ApplName");
                    oGIPData.NomineeName = this.getView().getModel("OptGIPHeaderMDL").getProperty("/NomineeName");
                    oGIPData.NomRelation = this.getView().getModel("OptGIPHeaderMDL").getProperty("/NomRelation");
                    oGIPData.EmployeeStatus = this.getView().getModel("OptGIPHeaderMDL").getProperty("/EmployeeStatus");
                    oGIPData.IfscCode = this.getView().getModel("OptGIPHeaderMDL").getProperty("/IfscCode");
                    oGIPData.JournalNumber = this.getView().getModel("OptGIPHeaderMDL").getProperty("/JournalNumber");
                    oGIPData.FromAccountNo = this.getView().getModel("OptGIPHeaderMDL").getProperty("/FromAccountNo");
                    // oGIPData.Error = this.getView().getModel("OptGIPHeaderMDL").getProperty("/Error");
                    // oGIPData.EmployeeStatus = "";

                    // oGIPData.Dependent = this.getView().getModel("oDepModel1").getData();


                    var Premium = [];
                    Premium.push(this.getView().getModel("oPremiumModel").getData());
                    oGIPData.Premium = Premium;


                    // oGIPData.Dependent = that.getView().byId("idform2").getSelectedItems();

                    //Item Data
                    var aSelectedItemBranchData = [];
                    var aItemBranchData = this.getView().getModel("oDepModel").getData();
                    var aIndices = this.getView().byId("idDependants").getSelectedIndices();
                    var aMsg;
                    var ManTable = this.getView().getModel("oDepModel1").getData();

                    if (oGIPData.PolicyType == "Self") {
                        oGIPData.Dependent = [];
                    } else {
                        if (aIndices.length < 1) {
                            if (oGIPData.PolicyType == "Parents" || oGIPData.PolicyType == "SelfParent") {
                                if (ManTable.length == 1 && (ManTable[0].DependentName == "" || ManTable[0].Relation == "" || ManTable.Gender == "" || ManTable.Birthdate == "")) {
                                    aMsg = "Please Enter the details in the Dependants table.";
                                    MessageBox.warning(aMsg, {
                                        title: "Information"
                                    });
                                    return;
                                }
                            } else {
                                aMsg = "Please select item(s) from table to continue.";
                                MessageBox.warning(aMsg, {
                                    title: "Information"
                                });
                                return;
                            }
                        } else {
                            //logic for selected items from table
                            for (var i = 0; i < aIndices.length; i++) {
                                aSelectedItemBranchData.push(aItemBranchData[aIndices[i]]);
                            }
                        }
                        oGIPData.Dependent = aSelectedItemBranchData;
                    }

                    oGIPData.Dependent = [...oGIPData.Dependent, ...ManTable];


                    var oBackEndModel = this.getOwnerComponent().getModel();
                    oBackEndModel.setUseBatch(false);
                    sap.ui.core.BusyIndicator.show(0);

                    oBackEndModel.create(
                        "/HeaderSet", oGIPData, {
                        success: jQuery.proxy(this._fcreateSuccess, this),
                        error: jQuery.proxy(this._fBackEndInvocationError, this)
                    });
                }
            },

            _fcreateSuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().getModel("OptGIPHeaderMDL").setProperty("/SubmitEnable", true);

                if (response.statusCode == "201") {
                    // that.onStartUpload(); //upload Attachment 

                    sap.m.MessageBox.success("Request: " + sReqid + " submitted and sent for approval", {
                        title: "Success",
                        actions: [sap.m.MessageBox.Action.OK],
                        emphasizedAction: sap.m.MessageBox.Action.OK,
                        onClose: function (oAction) {
                            if (oAction === "OK") {
                                that.onPressCancel(); //clearing the fields,post submission
                                that.resetPageData();
                            }
                        }
                    });
                } else {
                    sap.m.MessageBox.error("Error Occured at backend", {
                        title: "Error"
                    });
                }
            },


            //Event triggered on click on cancel at Switch user Dialog
            onPressCancelSwitchUser: function () {
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;

            },

            //Event triggered on Switch user Dialog OK button is triggered
            onPressOKSwitchUser: function (oEvent) {
                var otherUser = sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").getValue();
                if (otherUser) {
                    //Internal method to call the API and display the data.
                    this._fnDisplayOtherPernr(otherUser);
                    //clear the data and destroy the dialog
                    sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue("");
                    this._idOpenDialogSwitchUser.close();
                    this._idOpenDialogSwitchUser.destroy();
                    this._idOpenDialogSwitchUser = null;
                } else {
                    this._idOpenDialogSwitchUser.close();
                }
            },

            //Other Pernr Logic (internal function)
            _fnDisplayOtherPernr: function (otherUser) {
                if (otherUser.trim() !== "") {
                    sOtherpernr = otherUser;
                    this.getView().byId("idOthersSwitchUserBtn").setType("Emphasized");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Transparent");
                    this.resetPageData();
                } else {
                    MessageToast.show("Enter Employee Number");
                }
            },

            onPressSelfUser: function (oEvent) {
                if (oEvent.getSource().getType() !== "Emphasized") {
                    sOtherpernr = "";
                    // oGlobalModel = this.getView().getModel("oGlobalModel");
                    // this.getView().getModel("oGlobalModel").setProperty("/OtherPernr", sOthersPerrn);
                    this.getView().byId("idOthersSwitchUserBtn").setType("Transparent");
                    this.getView().byId("idSelfSwitchUserBtn").setType("Emphasized");
                    this.resetPageData();
                } else {
                    MessageToast.show("Already in self mode");
                }
            },

            onPressNew: function (oEvent) {
                flag = "X";
                this.getView().byId("idObjectPageSubSection").setVisible(false);
                this.getView().byId("idObjectPageSubSection1").setVisible(true);
                this.getView().byId("idObjectPageSubSection2").setVisible(true);
                this.getView().byId("idObjectPageSubSection3").setVisible(true);
                this.getView().byId("idObjectPageSubSection5").setVisible(true);
                this.getView().byId("idSubmit").setVisible(true);

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                // // Dependent details
                // var aFilters = [];

                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOtherpernr));
                // oBackEndModel.read("/DependentSet", {
                //     filters: aFilters,
                //     success: (that._fGetDepSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                //  Personal details

                var aFilters = [];

                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOtherpernr));
                oBackEndModel.read("/PerdetailSet", {
                    filters: aFilters,
                    success: (that._fGetPerSuccess),
                    error: (that._fBackEndInvocationError)
                });

            },

            onPressExist: function (oEvent) {
                flag = "Y";
                this.getView().byId("idObjectPageSubSection").setVisible(false);
                this.getView().byId("idObjectPageSubSection1").setVisible(true);
                this.getView().byId("idObjectPageSubSection2").setVisible(true);
                this.getView().byId("idObjectPageSubSection3").setVisible(true);
                this.getView().byId("idObjectPageSubSection5").setVisible(true);
                this.getView().byId("idSubmit").setVisible(true);

                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                // // Dependent details
                // var aFilters = [];

                // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOtherpernr));
                // oBackEndModel.read("/DependentSet", {
                //     filters: aFilters,
                //     success: (that._fGetDepSuccess),
                //     error: (that._fBackEndInvocationError)
                // });

                //  Personal details

                var aFilters = [];

                aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sOtherpernr));
                oBackEndModel.read("/PerdetailSet", {
                    filters: aFilters,
                    success: (that._fGetPerSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            resetPageData: function () {
                // sRequestId = "";
                var oBackEndModel = this.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();
                if (sOtherpernr !== "") {
                    //OtherPerrn case

                    this.getView().byId("idObjectPageSubSection").setVisible(true);
                    this.getView().byId("idObjectPageSubSection1").setVisible(false);
                    this.getView().byId("idObjectPageSubSection2").setVisible(false);
                    this.getView().byId("idObjectPageSubSection3").setVisible(false);
                    this.getView().byId("idObjectPageSubSection5").setVisible(false);
                    this.getView().byId("idSubmit").setVisible(false);


                    oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='" + sOtherpernr + "',PolicyType='" + oSelectedkey + "')", {
                        urlParameters: {
                            "$expand": "Dependent,History,Claim,Premium"
                        },
                        success: (that._fGetHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });

                } else {
                    //Pernr case

                    this.getView().byId("idObjectPageSubSection").setVisible(false);
                    this.getView().byId("idObjectPageSubSection1").setVisible(true);
                    this.getView().byId("idObjectPageSubSection2").setVisible(true);
                    this.getView().byId("idObjectPageSubSection3").setVisible(true);
                    this.getView().byId("idObjectPageSubSection5").setVisible(true);
                    this.getView().byId("idSubmit").setVisible(true);

                    oBackEndModel.read("/HeaderSet(Reqid='',Pernr='" + sPernr + "',Otherpernr='',PolicyType='" + oSelectedkey + "')", {
                        urlParameters: {
                            "$expand": "Dependent,History,Claim,Premium"
                        },

                        success: (that._fGetHeaderSuccess),
                        error: (that._fBackEndInvocationError)
                    });


                    //  Personal details

                    var aFilters = [];

                    aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, sPernr));
                    oBackEndModel.read("/PerdetailSet", {
                        filters: aFilters,
                        success: (that._fGetPerSuccess),
                        error: (that._fBackEndInvocationError)
                    });
                }
            },

            //Event triggered on "OK" button of f4 help dialog is pressed
            onConfirm: function (oEvent) {
                sap.ui.core.Fragment.byId("swicthUser", "idSwitchPernr").setValue(oEvent.getSource().getBindingContext().getProperty("PERNR"));
                this._oValueHelpDialog.destroy();
            },

            //Event triggered on cancel/close of F4 Dialog is pressed
            fnCancel: function () {
                this._oValueHelpDialog.destroy();
                this.CompanyCode = "*";
                this.branch = "N";
                this.zone = "N";
            },

            //Event triggered on click of Switch user link at Header
            onPressSwitchUser: function () {
                if (!this._idOpenDialogSwitchUser) {
                    this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                        "zgipapprmar.Fragment.SwitchUserCase", this);
                    this.getView().addDependent(this._idOpenDialogSwitchUser);
                }
                this.getView().getModel("oGlobalModel").setProperty("/sOtherpernr", "");
                this._idOpenDialogSwitchUser.open();
            },

            onAddItem: function (oEvent) {
                var Model = this.getView().getModel("oDepModel1").getData();
                Model.push({
                    "DependentName": "",
                    "Relation": "",
                    "Gender": "",
                    "Birthdate": null,
                    "PhysicalChallenged": ""
                });
                this.getView().getModel("oDepModel1").setData(Model);

                if (Model.length == 2) {
                    this.getView().byId("idAddLOP").setEnabled(false);
                }
            },

            onDeleteItem: function (oEvent) {
                var selectedItem = this.getView().byId("idDependantsTable").getSelectedItem().getBindingContext("oDepModel1").getPath().split("/")[1];
                var oModel = this.getView().getModel("oDepModel1");
                var oData = oModel.getData();
                oData.splice(selectedItem, 1);
                this.getView().getModel("oDepModel1").setData(oData);

                var Model = this.getView().getModel("oDepModel1").getData();
                if (Model.length < 2) {
                    this.getView().byId("idAddLOP").setEnabled(true);
                }

            },


            // Cancel Button
            onPressCancel: function () {

                this.getView().byId("idPolicy").setValue("");
                this.getView().byId("idSum").setValue("");
                this.getView().byId("idPremiumInclGST1").setValue("");
                this.getView().byId("idName2").setValue("");
                this.getView().byId("idRelationship").setValue("");
                this.getView().byId("idAppName").setValue("");
                this.getView().byId("idGender").setValue("");
                this.getView().byId("idmobile").setValue("");
                this.getView().byId("idmail").setValue("");
                this.getView().byId("idAddress").setValue("");
                // this.getView().byId("idRelationship").setValue("");
                this.getView().byId("idName2").setValue("");
                this.getView().byId("idADOB").setValue("");
                // this.getView().byId("idAGen").setValue("");
                // this.getView().byId("idDependants").setValue("");
                this.getView().getModel("oDepModel").setProperty("/", "");
                // this.getView().getModel("oDepModel1").setProperty("/", "");
            },

            onpdfpress: function (oEvent) {
                // var sReqid = oEvent.getSource().getProperty("/Reqid");
                var path = oEvent.getSource().getBindingContext("OptGIPHistory").getPath().split("/")[1];
                var Reqid = oEvent.getSource().getModel("OptGIPHistory").oData[path].Reqid;
                var opdfViewer = new PDFViewer();
                this.getView().addDependent(opdfViewer);
                var sServiceURL = this.getView().getModel().sServiceUrl;
                var sSource = sServiceURL + "/AttachmentSet(Reqid='" + Reqid + "')/$value";
                window.open(sSource);
            },

            //History - Selection of item from History Table
            onPressItem: function (oEvent) {
                var sSelItem = oEvent.getParameters("selectedItem").listItem.getBindingContext("OptGIPHistory").getObject();
                sSelReqID = sSelItem.Reqid;
                sSelPernr = sSelItem.Pernr;
                if (sSelItem.ClaimStatus == "PROGRESS") { //Pending
                    this.getView().byId("idHistoryBtnCancel").setVisible(true);
                } else {
                    this.getView().byId("idHistoryBtnCancel").setVisible(false);
                }
            },

            //History - Cancellation of Request
            onPressHistoryCancel: function () {

                var dialog = new Dialog({
                    title: 'Confirmation',
                    type: 'Message',
                    content: new Text({ text: 'Are you sure you want to cancel the request?' }),
                    beginButton: new Button({
                        type: ButtonType.Emphasized,
                        text: 'Submit',
                        press: function () {
                            var oGIPDataHistData = {};
                            oGIPDataHistData.Reqid = sSelReqID;

                            //Payload for Cancel
                            var oTemp_JSON = new JSONModel({
                                "Reqid": sSelReqID,
                                "Pernr": sSelPernr
                            });

                            var oBackEndModel = that.getOwnerComponent().getModel();
                            oBackEndModel.setUseBatch(false);
                            sap.ui.core.BusyIndicator.show(0);

                            oBackEndModel.create(
                                "/HistorySet", oTemp_JSON.getData(), {
                                success: jQuery.proxy(that._fCancelHistorySuccess, that),
                                error: jQuery.proxy(that._fBackEndInvocationError, that)
                            });

                            // MessageToast.show('Cancellation Request - sent for approval!');
                            dialog.close();
                        }
                    }),
                    endButton: new Button({
                        text: 'Cancel',
                        press: function () {
                            dialog.close();
                        }
                    }),
                    afterClose: function () {
                        dialog.destroy();
                    }
                });

                dialog.open();
            },

            _fCancelHistorySuccess: function (oData, response) {
                sap.ui.core.BusyIndicator.hide();

                that.getView().byId("idHistoryBtnCancel").setVisible(false);
                that.getView().byId("idHistoryTable").removeSelections();

                var t = "";

                var oBackEndModel = that.getOwnerComponent().getModel();
                sap.ui.core.BusyIndicator.show();

                oBackEndModel.read("/HeaderSet(Reqid='" + t + "',Pernr='" + sPernr + "',Otherpernr='',PolicyType='')", {
                    urlParameters: {
                        "$expand": "History"
                    },
                    success: (that._fGetClaimHisTSuccess),
                    error: (that._fBackEndInvocationError)
                });
            },

            _fGetClaimHisTSuccess: function (oData) {
                sap.ui.core.BusyIndicator.hide();
                that.getView().getModel("OptGIPHistory").setData(oData.History.results);
                that.getView().getModel("OptGIPHistory").updateBindings();
            },

            // Added on 24-03-2026 (Adii) validation on DOB Change

            onDOBChange: function () {
                var oView = this.getView();
                var oHeader = oView.getModel("OptGIPHeaderMDL");
                var oPrem = oView.getModel("oPremiumModel");
                oHeader.setProperty("/AppGender", "");
                oHeader.setProperty("/PolicyType", "");
                oHeader.setProperty("/SumInsured", "");
                oHeader.setProperty("/PremiumIncgst", "");
                oView.byId("idGender").setSelectedKey("");
                oView.byId("idPolicy").setSelectedKey("");
                oView.byId("idSum").setSelectedKey("");
                oView.byId("idPremiumInclGST1").setValue("");
                oPrem.setData({});
                oHeader.updateBindings(true);
                oPrem.updateBindings(true);
            },

        });
    });