var Appty, Cmpno, SCmpno, sPernr, saveEvent, that, attHrmSec, FirstAttFlag, rowContextPath, attPernr, oMainModel, AttachModel, attData, Cmpno, oTimeModel, Mode, ApproverAttachModel;
sap.ui.define([

    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/ui/core/format/DateFormat",
    "sap/m/UploadCollectionParameter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
], function (Controller, UIComponent, DateFormat, UploadCollectionParameter, Filter, FilterOperator, MessageBox) {

    "use strict";

    return Controller.extend("zcomplapprove.controller.BaseController", {

        // some basic functio8nalities

        // just this.getRouter() ...
        getRouter: function () {

            // ... instead of
            return UIComponent.getRouterFor(this);

        },
        // just this.getResoureBundle() ... 
        getResourceBundle: function () {

            // ... instead of
            return this.getOwnerComponent().getModel("i18n").getResourceBundle();

        },

        oDataFetch: function (SCmpn, Cmpn, Appty, Mode) {
            sap.ui.core.BusyIndicator.show(0);
            that = this;
            this.Appty = Appty;
            this.Mode = Mode;
            SCmpno = Cmpn;
            Cmpno = SCmpn;
            // if (Cmpno !== "") {
            //     Cmpno = Cmpno.split("/")[0] + "-" + Cmpno.split("/")[1] + "-" + Cmpno.split("/")[2] + "-" + Cmpno.split("/")[3];
            // }

            that.getView().getModel().read("/ComplaintSet(Cmpno='" + Cmpno + "',ApplType='" + Appty + "',Zmode='" + Mode + "')", {
                urlParameters: {
                    "$expand": "HRMSectSet"
                },
                success: function (oData, response) {

                    sap.ui.core.BusyIndicator.hide();
                    oMainModel = new sap.ui.model.json.JSONModel(oData);
                    oMainModel.setDefaultBindingMode("TwoWay");
                    that.getView().setModel(oMainModel, "oMainModel");
                    that.getView().getModel().read("/HRMDeptSet", {
                        //filters: aFilters,
                        success: function (oData) {
                            that.getView().getModel("dropdownModel").setData(oData);
                            if (oMainModel.oData.HRMSectSet.results.length == 0) {
                                // that.fnAddRow();
                            }
                            // that.onSelectMode();
                        },
                        error: (that._fBackEndInvocationError)
                    });

                    if (oData.Zmode === "01") {
                        that.getView().byId("idRegNum").setVisible(true);
                    }
                    else {
                        that.getView().byId("idRegNum").setVisible(false);
                    }
                    that.getAttachments(Cmpno);

                }.bind(this),
                error: function (oError, response) {
                    sap.ui.core.BusyIndicator.hide(0);
                    if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                        sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                    } else {
                        var sMsg = $(oError.responseText).find('message').first().text();
                    }
                    sap.m.MessageBox.error(sMsg);
                }.bind(this)
            });

        },

        fnAddRow: function (oEvent) {
            var oModSch = '/HRMSectSet/results/';
            var coreModel = that.getView().getModel("oMainModel");
            var oModelData = that.getView().getModel("oMainModel").getProperty(oModSch);
            // var odtrcpt = coreModel.getProperty("/RecptBnkdate");

            // if (oModelData == undefined) {
            //     var HRMSectSets = { HRMSectSet: { results: [] } };
            //     var oModelData1 = that.getView().getModel("oMainModel").getData();
            //     var displayParamString = $.extend(oModelData1, HRMSectSets);
            //     var displayParamString1 = that.getView().getModel("oMainModel").getProperty(oModSch);
            //     displayParamString1.push({

            //         Cmpno: "",
            //         ApplType: "00",
            //         Seqno: 1,
            //         HrmSect: "",
            //         HRMSectText: "",
            //         SectStatus: "00",
            //         DeskPernr: "",
            //         DtRcpt: odtrcpt,
            //         TmRcpt: "PT00H00M00S",
            //         Comments: "",
            //         // DskOffComments: "",
            //         Mandt: "",
            //         AdgmPernr: ""
            //     });

            oModelData.push({
                Cmpno: "",
                ApplType: "00",
                Seqno: 1,
                HrmSect: "",
                HRMSectText: "",
                SectStatus: "00",
                DeskPernr: "",
                DtRcpt: null,
                TmRcpt: "PT00H00M00S",
                Comments: "",
                // DskOffComments: "",
                Mandt: "",
                AdgmPernr: ""
            });
            var oBinding = that.getView().byId("idSectionTable").getBinding("items");
            coreModel.refresh();
            coreModel.updateBindings();

            // }

            // else {
            //     oModelData.push({

            //         Cmpno: "",
            //         ApplType: "01",
            //         Seqno: 1,
            //         // HrmSect: "",
            //         SectStatus: "01",
            //         DeskPernr: "",
            //         DtRcpt: odtrcpt,
            //         TmRcpt: "PT00H00M00S",
            //         Comments: "",
            //         // DskOffComments: "",
            //         Mandt: "",
            //         AdgmPernr: ""
            //     });
            //     var oBinding = that.getView().byId("idSectionTable").getBinding("items");
            //     coreModel.refresh();
            //     coreModel.updateBindings();


            // }

            // var len = oModelData.length;
            // var lineno = len + 1;

            // if (lineno > 5)
            //     return;


        },

        fnDelRow: function (oEvent) {

            attHrmSec = oEvent.getSource().getParent().getCells()[0].getSelectedKey();
            attPernr = oEvent.getSource().getParent().getCells()[1].getValue();
            //delete from backen table 
            that.getView().getModel().remove("/HRMSect(Cmpno='" + Cmpno + "',ApplType='" + this.Appty + "',HrmSect='" + attHrmSec + "')", {
                // filters: aFilters,
                success: function (oData) {

                },
                error: (that._fBackEndInvocationError)
            });


            var oModSch = '/HRMSectSet/results/';
            var coreModel = that.getView().getModel("oMainModel");
            var oModel = that.getView().getModel("oMainModel");//.getProperty(oModSch);  
            var length = oModel.oData.HRMSectSet.results.length;
            var lineno = length + 1;
            var id = oEvent.getSource().getId();
            var sPath1 = oEvent.getSource().oPropagatedProperties.oBindingContexts.oMainModel.sPath;
            var Id = sPath1.split("/");
            var Id1 = Id[1];
            var index = Number(Id[3]);

            if (index == 0 && oModel.oData.HRMSectSet.results.length == 1) {
                oModel.oData.HRMSectSet.results[index].Cmpno = '';
                oModel.oData.HRMSectSet.results[index].ApplType = '';
                oModel.oData.HRMSectSet.results[index].HrmSect = "";
                oModel.oData.HRMSectSet.results[index].Seqno = 1;
                oModel.oData.HRMSectSet.results[index].SectStatus = "";
                // oModel.oData.HRMSectSet.results[index].Reqst = "";
                oModel.oData.HRMSectSet.results[index].DeskPernr = "";
                oModel.oData.HRMSectSet.results[index].DtRcpt = odtrcpt;
                oModel.oData.HRMSectSet.results[index].TmRcpt = "";
                oModel.oData.HRMSectSet.results[index].Comments = "";
                // oModel.oData.HRMSectSet.results[index].DskOffComments = "";
                oModel.oData.HRMSectSet.results[index].AdgmPernr = "";
                // oModel.oData.HRMSectSet.results[index].DgmLglComm = "";
            }
            else {
                for (var i = index; i < length; i++) {
                    if (i != length - 1) {
                        oModel.oData.HRMSectSet.results[i] = oModel.oData.HRMSectSet.results[i + 1]
                    }
                }

                if (index == length - 1)
                    oModel.oData.HRMSectSet.results.splice(index, 1)
                else
                    oModel.oData.HRMSectSet.results.splice(length - 1, 1);

                for (var i = 0; i < oModel.oData.HRMSectSet.results.length; i++) {
                    oModel.oData.HRMSectSet.results[i].Seqno = 1;
                }
            }

            coreModel.refresh();
            coreModel.updateBindings();

        },



        AttLinkPress: function (oEvent) {
            var obj = oEvent.getSource().getBindingContext("AttachModel").getObject();
            // window.open(obj.Uri);
            var Media = obj.__metadata.media_src;
            var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
            window.open(sMedia);

        },

        // onDeleteFileItem: function (oEvent) {

        //     if (oMainModel.oData.AttachmentSet.results.length > 0) {
        //         for (var i = 0; i < oMainModel.oData.AttachmentSet.results.length; i++) {
        //             var attachFound = false;
        //             if (oMainModel.oData.AttachmentSet.results[i].FileName == oEvent.getSource().getFileName()) {
        //                 oMainModel.oData.AttachmentSet.results.splice(i, 1);
        //                 saveEvent = true;
        //             }

        //         }
        //     }

        //     oMainModel.refresh();
        //     oMainModel.updateBindings()


        // },

        onChange: function (oEvent) {

            var oUploadCollection = oEvent.getSource();

            var oView = this.getView();
            var oModel = oView.getModel();
            var array = [];
            array.push(oEvent.getParameters().files[0]);
            oModel.refreshSecurityToken();
            // Header Token
            var oCustomerHeaderToken = new UploadCollectionParameter({
                name: "x-csrf-token",
                value: oModel.getSecurityToken()
            });
            oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

            var Cmpno = "";
            // var Appty = null;

            array[0].Cmpno = Cmpno;
            array[0].ApplType = "01";
            array[0].FileName = array[0].name;

            array[0].MimeType = array[0].type;

            // attData.results.push(array[0]);

            if (oMainModel.oData.AttachmentSet == undefined) {

                var AttachSets = { AttachmentSet: { results: [] } };
                var oModelData1 = that.getView().getModel("oMainModel").getData();
                $.extend(oModelData1, AttachSets);
                oMainModel.oData.AttachmentSet.results.push(array[0]);
                oMainModel.refresh();
                oMainModel.updateBindings();

            } else {
                oMainModel.oData.AttachmentSet.results.push(array[0]);
                oMainModel.refresh();
                oMainModel.updateBindings();
            }



        },

        dateForSap: function (inDate) {
            var tdDt = new Date(inDate);
            var h = tdDt.getUTCHours();
            var min = tdDt.getUTCMinutes() + 1;
            var sec = tdDt.getUTCSeconds() + 1;

            var uDtYyyy = '';
            var year = '';
            var mth = '';
            var day = '';
            var month = '';
            var fDay = '';
            year = tdDt.getFullYear();
            mth = tdDt.getMonth();
            day = tdDt.getDate();

            if (mth < 10) {
                month = (+(mth) + 1);
                if (month < 10) {
                    month = "0" + month;
                }
            } else
                month = "" + (+(mth) + 1);
            if (day < 10)
                fDay = '0' + day;
            else
                fDay = "" + day;
            uDtYyyy = year + "-" + month + "-" + fDay;

            var outDate = uDtYyyy + "T" + h + ":" + min + ":" + sec;
            return outDate;
        },

        fnSetValueState: function (oEvent) {
            oEvent.getSource().setValueState("None");

        },

        onSelectMode: function (oEvent) {
            var selMode = this.getView().byId("idSelMode").getSelectedKey();
            if (selMode === "1") {
                this.getView().byId("idRegNum").setVisible(true);

            }
            else if (selMode === "2") {
                this.getView().byId("idRegNum").setVisible(false);
            }
            else {
                this.getView().byId("idRegNum").setVisible(false);
            }

            this.fnSetValueState(oEvent);
        },

        onEnterDateofApplication: function (oEvent) {
            var AppDate = this.getView().byId("idAppDate").getDateValue();
            // AppDate = this.dateForSap(AppDate);
            AppDate = new Date(AppDate);

            var oFormatDate1 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "YYYYMMdd", });
            var odateTo2 = oFormatDate1.format(AppDate);

            that.getView().getModel().read("/DispDateCalcSet(InputDate='" + odateTo2 + "')", {
                // filters: aFiltersNew,
                success: function (oData, response) {
                    var date = new Date(oData.OuputDate);
                    var oFormatDate11 = sap.ui.core.format.DateFormat.getDateTimeInstance({ pattern: "MM/dd/yyyy", });
                    var odateTo22 = oFormatDate11.format(date);
                    that.getView().getModel("oMainModel").setProperty("/DispDate", date);
                    // that.getView().byId("idDisposalDate").setDateValue(odateTo22);
                    // that.getView().getModel("oMainModel").setProperty("/DispDate", new Date(date.getFullYear(), date.getMonth(), date.getDate()));
                },
                error: (that._fBackEndInvocationError)
            });

            this.validateDateValue(oEvent)
        },

        validateDateValue: function (oEvent) {
            oEvent.getSource().setValueState("None");
        },

        //Row validation displinary action

        chkSectionMandFields: function () {

            var errFlag;
            if (that.getView().byId("idSectionTable").getItems().length > 0) {
                that.getView().byId("idSectionTable").getItems().forEach(function (item, i) {
                    item.getCells().forEach(function (cell, j) {

                        if (typeof cell.getValue === 'function') {
                            if (cell.getValue().trim() === "" || cell.getValue().trim() === "00000000") {
                                that.getView().byId(cell.sId).setValueState("Error");

                                errFlag = "Y";

                            }
                            else {
                                errFlag = "N"
                            }
                        }
                        else if (typeof cell.getSelectedKey === 'function') {
                            if (cell.getSelectedKey() === null || cell.getSelectedKey() === "") {
                                that.getView().byId(cell.sId).setValueState("Error");
                                errFlag = "Y";

                            }
                            else {
                                errFlag = "N"
                            }

                        }

                    })
                })
                if (errFlag === "Y") {
                    var sMessage = "Please enter HRM Section fields to submit the request";
                    var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                        .length;
                    sap.m.MessageBox.error(sMessage, {
                        styleClass: bCompact ? "sapUiSizeCompact" : "",
                    });
                    return false;
                }
                else {
                    return true;
                }
            }
            else {
                sap.m.MessageBox.error("Please add HRM Section details");
                return false;
            }


        },



        ValidateMandtFields: function () {


            var mandFields = ["idRegNum", "idSelMode", "idName", "idAppDate", "idReceivedDate", "idHOReceiptDate"];

            for (var i = 0; i < mandFields.length; i++) {
                if (that.getView().byId(mandFields[i]).mProperties.value !== undefined) {
                    if ((that.getView().byId(mandFields[i]).getValue() == null ||
                        that.getView().byId(mandFields[i]).getValue() == "") && that.getView().byId(mandFields[i]).getVisible() === true) {
                        that.getView().byId(mandFields[i]).setValueState("Error");

                        var sMessage = "Please enter all mandatory fields to submit the request";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });
                        return false;


                    }
                }
                else { //for drop down fields 
                    if ((that.getView().byId(mandFields[i]).getSelectedKey() == null ||
                        that.getView().byId(mandFields[i]).getSelectedKey() == "00" ||
                        that.getView().byId(mandFields[i]).getSelectedKey() == "") && that.getView().byId(mandFields[i]).getVisible() === true) {
                        that.getView().byId(mandFields[i]).setValueState("Error");
                        var sMessage = "Please enter all mandatory fields to submit the request";
                        var bCompact = !!that.getView().$().closest(".sapUiSizeCompact")
                            .length;
                        sap.m.MessageBox.error(sMessage, {
                            styleClass: bCompact ? "sapUiSizeCompact" : "",
                        });

                        return false;

                    }
                }

            }


            return true;

        },



        onApproveComplaint: function (oEvent, flnm) {
            debugger;
            var SubModel = that.getView().getModel("oMainModel");
            var jModel = new sap.ui.model.json.JSONModel();
            var sData = SubModel.getJSON();
            jModel.setJSON(sData);
            // jModel.oData.DispDate = new Date(jModel.oData.DispDate);
            jModel.oData.ApplType = this.Appty;
            // jModel.oData.StatusCode = "01";
            // delete jModel.oData.DeskPernr;


            // if (that.getView().byId("col5").getValue() !== "") {

                if (oEvent.getSource().mProperties.text === "Approve") {

                    jModel.oData.ActionType = "AP"
                }
                else {
                    jModel.oData.ActionType = "RJ"
                }

                for (var i = 0; i < jModel.oData.HRMSectSet.results.length; i++) {
                    jModel.oData.HRMSectSet.results[i].Cmpno = Cmpno;
                    jModel.oData.HRMSectSet.results[i].ApplType = this.Appty;

                    if (jModel.oData.HRMSectSet.results[i].CreatedDate != "" && jModel.oData.HRMSectSet.results[i].CreatedDate != null)
                        jModel.oData.HRMSectSet.results[i].CreatedDate = that.dateForSap(jModel.oData.HRMSectSet.results[i].CreatedDate);
                    else
                        jModel.oData.HRMSectSet.results[i].CreatedDate = null;
                    if (jModel.oData.HRMSectSet.results[i].DtRcpt != "" && jModel.oData.HRMSectSet.results[i].DtRcpt != null)
                        jModel.oData.HRMSectSet.results[i].DtRcpt = that.dateForSap(jModel.oData.HRMSectSet.results[i].DtRcpt);
                    else
                        jModel.oData.HRMSectSet.results[i].DtRcpt = null;

                    if (jModel.oData.HRMSectSet.results[i].ChangeDate != "" && jModel.oData.HRMSectSet.results[i].ChangeDate != null)
                        jModel.oData.HRMSectSet.results[i].ChangeDate = that.dateForSap(jModel.oData.HRMSectSet.results[i].ChangeDate);
                    else
                        jModel.oData.HRMSectSet.results[i].ChangeDate = null;
                }


                // for (var i = 0; i < jModel.oData.AttachmentSet.results.length; i++) {


                //     if (jModel.oData.AttachmentSet.results[i].Createdate != "" && jModel.oData.AttachmentSet.results[i].Createdate != null)
                //         jModel.oData.AttachmentSet.results[i].Createdate = that.dateForSap(jModel.oData.AttachmentSet.results[i].Createdate);
                //     else
                //         jModel.oData.AttachmentSet.results[i].Createdate = null;

                // }

                if (jModel.oData.DateAppl != "" && jModel.oData.DateAppl != null)
                    jModel.oData.DateAppl = that.dateForSap(jModel.oData.DateAppl);
                else
                    jModel.oData.DateAppl = null;

                if (jModel.oData.RecptBnkdate != "" && jModel.oData.RecptBnkdate != null)
                    jModel.oData.RecptBnkdate = that.dateForSap(jModel.oData.RecptBnkdate);
                else
                    jModel.oData.RecptBnkdate = null;

                if (jModel.oData.DispDate != "" && jModel.oData.DispDate != null)
                    jModel.oData.DispDate = that.dateForSap(jModel.oData.DispDate);
                else
                    jModel.oData.DispDate = null;

                if (jModel.oData.HrmLgldate != "" && jModel.oData.HrmLgldate != null)
                    jModel.oData.HrmLgldate = that.dateForSap(jModel.oData.HrmLgldate);
                else
                    jModel.oData.HrmLgldate = null;

                jModel.oData.Createdate = null;
                jModel.oData.ChangeDate = null;

                if (jModel.oData.Appl1Date != "" && jModel.oData.Appl1Date != null)
                    jModel.oData.Appl1Date = that.dateForSap(jModel.oData.Appl1Date);
                else
                    jModel.oData.Appl1Date = null;

                if (jModel.oData.Appl1RcptDate != "" && jModel.oData.Appl1RcptDate != null)
                    jModel.oData.Appl1RcptDate = that.dateForSap(jModel.oData.Appl1RcptDate);
                else
                    jModel.oData.Appl1RcptDate = null;

                if (jModel.oData.Appl1HRMDate != "" && jModel.oData.Appl1HRMDate != null)
                    jModel.oData.Appl1HRMDate = that.dateForSap(jModel.oData.Appl1HRMDate);
                else
                    jModel.oData.Appl1HRMDate = null;

                if (jModel.oData.Appl2Date != "" && jModel.oData.Appl2Date != null)
                    jModel.oData.Appl2Date = that.dateForSap(jModel.oData.Appl2Date);
                else
                    jModel.oData.Appl2Date = null;

                if (jModel.oData.Appl2RcptDate != "" && jModel.oData.Appl2RcptDate != null)
                    jModel.oData.Appl2RcptDate = that.dateForSap(jModel.oData.Appl2RcptDate);
                else
                    jModel.oData.Appl2RcptDate = null;


                if (jModel.oData.Appl2HRMDate != "" && jModel.oData.Appl2HRMDate != null)
                    jModel.oData.Appl2HRMDate = that.dateForSap(jModel.oData.Appl2HRMDate);
                else
                    jModel.oData.Appl2HRMDate = null;

                if (jModel.oData.Appl3Date != "" && jModel.oData.Appl3Date != null)
                    jModel.oData.Appl3Date = that.dateForSap(jModel.oData.Appl3Date);
                else
                    jModel.oData.Appl3Date = null;

                if (jModel.oData.Appl3RcptDate != "" && jModel.oData.Appl3RcptDate != null)
                    jModel.oData.Appl3RcptDate = that.dateForSap(jModel.oData.Appl3RcptDate);
                else
                    jModel.oData.Appl3RcptDate = null;

                if (jModel.oData.Appl3HRMDate != "" && jModel.oData.Appl3HRMDate != null)
                    jModel.oData.Appl3HRMDate = that.dateForSap(jModel.oData.Appl3HRMDate);
                else
                    jModel.oData.Appl3HRMDate = null;


                sap.ui.core.BusyIndicator.show();
                this.getView().getModel().create("/ComplaintSet", jModel.oData, {
                    success: function (oData, response) {
                        sap.ui.core.BusyIndicator.hide(0);

                        if (oData.ActionType === "AP") {
                            sap.m.MessageBox.success("Request Approved Successfully", {
                                actions: [MessageBox.Action.OK],
                                emphasizedAction: MessageBox.Action.OK,
                                onClose: function (sAction) {
                                    that.getOwnerComponent().getRouter().navTo("Home");

                                }
                            });
                        }
                        if (oData.ActionType === "RJ") {
                            sap.m.MessageBox.success("Request Rejected and sent back to HRM Legal Officer.", {
                                actions: [MessageBox.Action.OK],
                                emphasizedAction: MessageBox.Action.OK,
                                onClose: function (sAction) {
                                    that.getOwnerComponent().getRouter().navTo("Home");

                                }
                            });
                        }


                    }.bind(this),
                    error: function (oError) {

                        sap.ui.core.BusyIndicator.hide(0);
                        if (JSON.parse(oError.responseText).error.innererror.errordetails.length > 0) {
                            sMsg = JSON.parse(oError.responseText).error.innererror.errordetails[0].message;
                        } else {
                            var sMsg = $(oError.responseText).find('message').first().text();
                        }
                        sap.m.MessageBox.error(sMsg);
                    }.bind(this)
                })

            // } else {
            //     sap.m.MessageBox.error("Please Enter Comments");
            //     that.getView().byId("col5").setValueState("Error");
            // }


        },
        _fBackEndInvocationError: function (oData, response) {

            sap.ui.core.BusyIndicator.hide();

            var sMsg;
            if (JSON.parse(response.responseText).error.innererror.errordetails.length > 0) {
                sMsg = JSON.parse(response.responseText).error.innererror.errordetails[0].message;
            } else {
                sMsg = response.responseText;
            }
            sap.m.MessageBox.error(sMsg);
        },
        onCancel: function () {
            this.getOwnerComponent().getRouter().navTo("Home");
        },
        onPernrValueHelp1: function (oEvent) {
            this.oindex = oEvent.getParameters().id.slice(-1);

            this.getView().getModel("oMainModel").refresh();
            if (!this._idOpenDialogSwitchUser) {
                this._idOpenDialogSwitchUser = sap.ui.xmlfragment("swicthUser",
                    "zcomplapprove.Fragment.AddPernr", this);
                this.getView().addDependent(this._idOpenDialogSwitchUser);
            }
            this.getView().getModel("oMainModel").setProperty("/DeskPernr", "");
            this._idOpenDialogSwitchUser.open();

        },
        onShowDetials: function (oEvent) {
            // this.oindexShow = oEvent.getParameters().id.slice(-1);
            attHrmSec = oEvent.getSource().getParent().getCells()[0].getSelectedKey();
            attPernr = oEvent.getSource().getParent().getCells()[1].getValue();
            if (!this.idTimelineDia) {
                this.idTimelineDia = sap.ui.xmlfragment("timelineDtls",
                    "zcomplapprove.Fragment.Timeline", this);
                this.getView().addDependent(this.idTimelineDia);
            }

            this.idTimelineDia.open();

            var aFiltersRequ = [];
            aFiltersRequ.push(new sap.ui.model.Filter("Cmpno", sap.ui.model.FilterOperator.EQ, SCmpno));
            aFiltersRequ.push(new sap.ui.model.Filter("HrmSect", sap.ui.model.FilterOperator.EQ, attHrmSec));
            aFiltersRequ.push(new sap.ui.model.Filter("DeskPernr", sap.ui.model.FilterOperator.EQ, attPernr));
            aFiltersRequ.push(new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, this.Appty));
            sap.ui.core.BusyIndicator.show();
            that.getView().getModel().read("/ShowDetailsSet()", {
                filters: aFiltersRequ,
                success: function (oData) {
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().getModel("oTimeModel").setData(oData.results);
                },
                error: (that._fBackEndInvocationError)
            });


        },
        onShowDetialsAGM: function (oEvent) {
            // this.oindexShow = oEvent.getParameters().id.slice(-1);
            if (!this.idTimelineDiaAGDM) {
                this.idTimelineDiaAGDM = sap.ui.xmlfragment("timelineDtlsADGM",
                    "zcomplapprove.Fragment.TimelineADGM", this);
                this.getView().addDependent(this.idTimelineDiaAGDM);
            }

            this.idTimelineDiaAGDM.open();

            var aFiltersRequ = [];
            aFiltersRequ.push(new sap.ui.model.Filter("Cmpno", sap.ui.model.FilterOperator.EQ, SCmpno));
            // aFiltersRequ.push(new sap.ui.model.Filter("HRMSection", sap.ui.model.FilterOperator.EQ, "0001"));
            aFiltersRequ.push(new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, this.Appty));
            sap.ui.core.BusyIndicator.show();
            that.getView().getModel().read("/ShowMnComntsSet()", {
                filters: aFiltersRequ,
                success: function (oData) {
                    sap.ui.core.BusyIndicator.hide();
                    that.getView().getModel("oTimeModel").setData(oData.results);
                },
                error: (that._fBackEndInvocationError)
            });


        },
        fnCancelT: function () {
            this.idTimelineDia.destroy();
            this.idTimelineDia = null;
        },
        fnCancelADGM: function () {
            this.idTimelineDiaAGDM.destroy();
            this.idTimelineDiaAGDM = null;
        },
        onShowDetials1: function (oEvent) {
            // this.oindexShow = oEvent.getParameters().id.slice(-1);
            if (!this.idOpenDialogShowDetails) {
                this.idOpenDialogShowDetails = sap.ui.xmlfragment("showDetails",
                    "zcomplapprove.Fragment.ShowDetails", this);
                this.getView().addDependent(this.idOpenDialogShowDetails);
            }
            var oshowdtls = this.getView().getModel("oMainModel").getData();
            var ocmpno = oshowdtls.Cmpno;
            // var oselHRM = oshowdtls.HRMSectSet.results[this.oindexShow].HRMDeptvalue;

            var oselHRM = oEvent.getSource().getBindingContext("oMainModel").getObject().HrmSect;
            if (oselHRM == "" || oselHRM == undefined) {
                sap.m.MessageBox.error("Please select HRM Section");
                return;
            }
            this.idOpenDialogShowDetails.open();
            var aFiltersRequ = [];
            aFiltersRequ.push(new sap.ui.model.Filter("CmpNo", sap.ui.model.FilterOperator.EQ, ocmpno));
            aFiltersRequ.push(new sap.ui.model.Filter("HRMSection", sap.ui.model.FilterOperator.EQ, "0001"));
            aFiltersRequ.push(new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, Appty));
            that.getView().getModel().read("/ShowDetailsSet()", {
                filters: aFiltersRequ,
                success: function (oData) {
                    //    sap.ui.core.BusyIndicator.hide();
                    that.getView().getModel("showdtls").setData(oData.results);
                },
                error: (that._fBackEndInvocationError)
            });

        },
        onPressOKSwitchUser: function (oEvent) {
            var otherUser = sap.ui.core.Fragment.byId("swicthUser", "idInpPernr").getValue();
            if (otherUser) {
                this._idOpenDialogSwitchUser.close();
                this._idOpenDialogSwitchUser.destroy();
                this._idOpenDialogSwitchUser = null;
                var opernr = this.getView().getModel("oMainModel").getData();
                opernr.HRMSectSet.results[this.oindex].DeskPernr = otherUser;
                // this.getView().getModel("oMainModel").setProperty("/HRMSectSet/results/DeskPernr", otherUser);
                this.getView().getModel("oMainModel").refresh();
                this.getView().getModel("oMainModel").updateBindings();

            } else {
                this._idOpenDialogSwitchUser.close();
            }
        },
        //Event triggered on click on cancel at Switch user Dialog
        onPressCancelSwitchUser: function () {
            this._idOpenDialogSwitchUser.destroy();
            this._idOpenDialogSwitchUser = null;

        },
        onPressCancelShowDetails: function () {
            this.idOpenDialogShowDetails.destroy();
            this.idOpenDialogShowDetails = null;

        },
        onPressCancelAttachDetails: function () {
            this.idOpenDialogAttachDetails.destroy();
            this.idOpenDialogAttachDetails = null;

        },
        fnAttachments: function (oEvent) {
            if (!this.idOpenDialogAttachDetails) {
                this.idOpenDialogAttachDetails = sap.ui.xmlfragment("attachDetails",
                    "zcomplapprove.Fragment.AttachDetails", this);
                this.getView().addDependent(this.idOpenDialogAttachDetails);
            }
            // var oselHRM = oEvent.getSource().getBindingContext("oMainModel").getObject().HrmSect;
            // if (oselHRM == "" || oselHRM == undefined) {
            //     sap.m.MessageBox.error("Please select HRM Section");
            //     return;
            // }
            this.idOpenDialogAttachDetails.open();

        },
        onPressAttachments: function (oEvent) {

            // var Id = oEvent.getSource().getId().split("--")[2];
            // // var data = this.getView().getModel("oMainModel").getData();
            // // attHrmSec = data.HRMSectSet.results[0].HrmSect;
            // // attPernr = data.HRMSectSet.results[0].DeskPernr;
            // if (Id.includes("iCol5")) {

            //     attHrmSec = oEvent.getSource().getParent().getCells()[0].getSelectedKey();
            //     attPernr = oEvent.getSource().getParent().getCells()[1].getValue();
            //     if (attHrmSec === "") {
            //         sap.m.MessageBox.error("Please Select HRM Section");
            //         oEvent.getSource().getParent().getCells()[0].setValueState("Error");
            //         return;
            //     }
            //     if (attPernr === "") {
            //         sap.m.MessageBox.error("Please Enter PF No.");
            //         oEvent.getSource().getParent().getCells()[1].setValueState("Error");
            //         return;
            //     }
            // }
            // else {
            //      }

            attHrmSec = "0014";

            that.getView().byId("dAtt").setContentWidth("50%");
            var tab = that.getView().byId("oFrmVersion");

            this.getAttachments(Cmpno);

            that.getView().byId("dAtt").addContent(tab);
            that.getView().byId("dAtt").open();


        },

        fChangeUpload: function (oEvent) {
            attData = { results: [] };
            var Id = oEvent.getSource().getId().split("--")[2];
            var flnm = oEvent.getParameter("files")[0].name;
            var fTyp = oEvent.getParameter("files")[0].type;
            //files with same name - not allowed
            var UI_items = oEvent.getSource().getItems();
            for (var a = 0; a < UI_items.length; a++) {
                if (flnm == UI_items[a].getFileName()) {
                    var msg = "Files cannot be uploaded with same name. Please rename the file and try uploading again";
                    sap.m.MessageBox.success(msg, {
                        title: "Information"
                    });
                    return;
                }
            }
            var oUploadCollection = oEvent.getSource();
            var oView = this.getView();
            var oModel = oView.getModel();
            var array = [];
            array.push(oEvent.getParameters().files[0]);
            oModel.refreshSecurityToken();
            // Header Token
            var oCustomerHeaderToken = new UploadCollectionParameter({
                name: "x-csrf-token",
                value: oModel.getSecurityToken()
            });
            oUploadCollection.addHeaderParameter(oCustomerHeaderToken);

            array[0].Cmpno = Cmpno;
            array[0].ApplType = "01";
            array[0].HrmSect = attHrmSec;
            // array[0].DeskPernr = attPernr;
            array[0].FileName = array[0].name;
            array[0].Size = array[0].size;
            array[0].MimeType = array[0].type;

            attData.results.push(array[0]);

            //slug
            var slug = Cmpno + "|" + attHrmSec + "|" + "01" + "|" + flnm;

            if (Cmpno === "") {
                //to generate RTINo need to call create deep entity also 
                FirstAttFlag = true;
                this.onSubmitComplaint(oEvent, flnm);

            }

            else {
                FirstAttFlag = false;
                this.uploadFile(slug);
            }




        },

        uploadFile: function (slug) {
            sap.ui.core.BusyIndicator.show();
            var Uploaddata = this.getView().byId("idUploadCollection").getItems();
            var attacharry = [];
            var oServiceModel = this.getView().getModel();
            // /ApplicationSet(Rtino='" + sRtino + "',Appty='00')

            // ------------create entity set --------
            if (attData.results.length > 0) {
                if (attData.results[0].Uri === undefined) {

                    var obj = attData.results[0];
                    attacharry.push(obj);
                    var e = {
                        "x-csrf-token": oServiceModel.getSecurityToken(),
                        slug: slug
                    }
                    jQuery.ajax({
                        type: "POST",
                        url: oServiceModel.sServiceUrl + "/AttachmentSet",
                        headers: e,
                        cache: false,
                        contentType: false,
                        processData: false,
                        data: attacharry[0],
                        async: true,

                        success: function (oData, response) {

                            FirstAttFlag = false;
                            that.getAttachments(Cmpno);

                        },
                        error: function (error, response) {

                        }
                    })
                }
            }



        },

        onAttachItemOpen: function (oEvent) {
            var obj = oEvent.getSource().getBindingContext("ApproverAttachModel").getObject();
            // window.open(obj.Uri);
            var Media = obj.__metadata.media_src;
            var sMedia = Media.substring(Media.indexOf("/sap/"), Media.length);
            window.open(sMedia);
        },


        getAttachments: function (Cmpno) {
            // Fetch Attachments
            // attHrmSec = "";
            // attPernr = "";
            // attHrmSec = "00"
            // attPernr = "00000000"
            sap.ui.core.BusyIndicator.show();
            var aFilters = [];
            Cmpno = Cmpno.split("-")[0] + "/" + Cmpno.split("-")[1] + "/" + Cmpno.split("-")[2] + "/" + Cmpno.split("-")[3] + "-" + Cmpno.split("-")[4];
            aFilters.push(new sap.ui.model.Filter("Cmpno", sap.ui.model.FilterOperator.EQ, Cmpno));
            // aFilters.push(new sap.ui.model.Filter("ApplType", sap.ui.model.FilterOperator.EQ, "01"));
            // aFilters.push(new sap.ui.model.Filter("HrmSect", sap.ui.model.FilterOperator.EQ, attHrmSec));
            // aFilters.push(new sap.ui.model.Filter("Pernr", sap.ui.model.FilterOperator.EQ, attPernr));
            // aFilters.push(new sap.ui.model.Filter("FileName", sap.ui.model.FilterOperator.EQ, ""));

            // that.getView().getModel().read("/ComplaintSet(Cmpno='" + Cmpno + "',ApplType='" + Appty + "',Zmode='" + Mode + "')", {
            //     urlParameters: {
            //         "$expand": "AttachmentSet"
            //     },

            that.getView().getModel().read("/AttachmentSet", {
                filters: aFilters,

                success: function (oData) {

                    AttachModel = new sap.ui.model.json.JSONModel();
                    AttachModel.setData([]);
                    that.getView().setModel(AttachModel, "AttachModel");
                    // that.getView().getModel("AttachModel").setData(oData.results);
                    // AttachModel.refresh();
                    // AttachModel.updateBindings();

                    ApproverAttachModel = new sap.ui.model.json.JSONModel();
                    ApproverAttachModel.setData([]);
                    that.getView().setModel(ApproverAttachModel, "ApproverAttachModel");
                    
                    for (var i = 0; i < oData.results.length; i++) {
                        if (oData.results[i].HrmSect === "0014") {
                            ApproverAttachModel.oData.push(oData.results[i]);
                            ApproverAttachModel.refresh();
                            ApproverAttachModel.updateBindings();
                        }
                        else{
                            AttachModel.oData.push(oData.results[i]);
                            AttachModel.refresh();
                            AttachModel.updateBindings();
                        }
                    }
                        
                    var HRMtxt;

                    for (var i = 0; i < oData.results.length; i++) {
                        if (oData.results[i].HrmSect === "0011") {
                            HRMtxt = "BOARD MATTERS"
                        }
                        else if (oData.results[i].HrmSect === "0012") {
                            HRMtxt = "TRAINING"
                        }
                        else if (oData.results[i].HrmSect === "0013") {
                            HRMtxt = "WELFARE"
                        }
                        else if (oData.results[i].HrmSect === "0015") {
                            HRMtxt = "LEGAL"
                        }
                        else if (oData.results[i].HrmSect === "0016") {
                            HRMtxt = "OTHERS"
                        }
                        else if (oData.results[i].HrmSect === "0000") {
                            HRMtxt = "HRM LEGAL OFFICER"
                        }
                        else if (oData.results[i].HrmSect === "0001") {
                            HRMtxt = "OAD"
                        }
                        else if (oData.results[i].HrmSect === "0002") {
                            HRMtxt = "OSR"
                        }
                        else if (oData.results[i].HrmSect === "0003") {
                            HRMtxt = "OBD"
                        }
                        else if (oData.results[i].HrmSect === "0004") {
                            HRMtxt = "SALARY"
                        }
                        else if (oData.results[i].HrmSect === "0005") {
                            HRMtxt = "BPS"
                        }
                        else if (oData.results[i].HrmSect === "0006") {
                            HRMtxt = "NPS"
                        }
                        else if (oData.results[i].HrmSect === "0007") {
                            HRMtxt = "DM CELL"
                        }
                        else if (oData.results[i].HrmSect === "0008") {
                            HRMtxt = "PROMOTIONS"
                        }
                        else if (oData.results[i].HrmSect === "0009") {
                            HRMtxt = "TRANSFERS"
                        }
                        else if (oData.results[i].HrmSect === "0010") {
                            HRMtxt = "PPG"
                        }

                        that.getView().byId("idAttTable").getItems()[i].getCells()[0].setText(HRMtxt);

                    }
                    sap.ui.core.BusyIndicator.hide();

                },
                error: (that._fBackEndInvocationError)
            });
        },

        fTypMissmatch: function () {
            var fileFin = "Allowed file type are JPEG and PDF"
            sap.m.MessageBox.show(fileFin, {
                icon: sap.m.MessageBox.Icon.INFORMATION,
                title: "Information"
            });
            return 0;
        },

        fSizeExceed: function () {
            // var fileFin = "Maximum file size is 1MB for upload"
            // sap.m.MessageBox.show(fileFin, {
            //     icon: sap.m.MessageBox.Icon.INFORMATION,
            //     title: "Information"
            // });
            // return 0;

        },

        onCloseAttach: function (oEvent) {
            that.getView().byId("dAtt").close();
        },

        onDeleteFileItem: function (oEvent) {
            attData = { results: [] };
            for (var i = 0; i < ApproverAttachModel.oData.length; i++) {
                if (ApproverAttachModel.oData[i].FileName == oEvent.getSource().getFileName()) {
                    attData.results.push(ApproverAttachModel.oData[i]);
                    ApproverAttachModel.oData.splice(i, 1);
                }

            }
            ApproverAttachModel.refresh();
            ApproverAttachModel.updateBindings();
            var fileN = oEvent.getSource().getFileName();

            that.getView().getModel().remove("/AttachmentSet(Cmpno='" + Cmpno + "',Appty='01',HrmSect='" + attHrmSec + "',Pernr='',FileName='" + fileN + "')", {
                // filters: aFilters,
                success: function (oData) {
                    debugger;
                },
                error: (that._fBackEndInvocationError)
            });


            // delete call
            // var oServiceModel = this.getView().getModel();
            // if (attData.results.length > 0) {
            //     var obj = attData.results[0];


            //     var slug = sRtino + "|" + "01" + "|" + attHrmSec + "|" + attPernr + "|" + obj.FileName;
            //     var e = {
            //         "x-csrf-token": oServiceModel.getSecurityToken(),
            //         slug: slug
            //     }
            //     jQuery.ajax({
            //         type: "DELETE",
            //         url: oServiceModel.sServiceUrl + "/AttachmentSet",
            //         headers: e,
            //         cache: false,
            //         contentType: false,
            //         processData: false,
            //         data: obj,
            //         async: true,

            //         success: function (oData, response) {
            //             debugger;

            //         },
            //         error: function (error, response) {
            //             debugger;
            //         }
            //     })
            // }


        },
        onPernrValueHelp: function (oEvent) {
            var spath = oEvent.getSource().getParent().sId;
            var yArray = spath.split("-")
            var index = yArray[yArray.length - 1];
            rowContextPath = index;

            this.oValueHelpModel = this.getOwnerComponent().getModel();
            this._oValueHelpDialog = sap.ui.xmlfragment("EmpFrag1",
                "zcomplapprove.Fragment.AddPernr",
                this
            );
            this.getView().addDependent(this._oValueHelpDialog);


            if (this._oValueHelpDialog) {
                this._oValueHelpDialog.open();
            }
            this.onSearchPernr();


        },

        fnCancelPernr: function () {
            if (this._oValueHelpDialog) {
                this._oValueHelpDialog.destroy();
            }
        },

        onConfirmPernr: function (oEvent) {

            var oModel = that.getView().getModel("oMainModel");

            oModel.oData.HRMSectSet.results[rowContextPath].DeskPernr = oEvent.getSource().getCells()[0].getText();
            // oModel.oData.HRMSectSet.results[rowContextPath].Name = oEvent.getSource().getCells()[1].getText();

            oModel.refresh();
            oModel.updateBindings();

            if (this._oValueHelpDialog) {
                this._oValueHelpDialog.destroy();
            }

            that.getView().byId("idSectionTable").getItems()[rowContextPath].getCells()[1].setValueState("None");

        },
        onSearchPernr: function (oEvent) {
            sap.ui.core.BusyIndicator.show();
            var sValue1 = sap.ui.core.Fragment.byId("EmpFrag1", "idSearchPf").getValue();
            var sValue2 = sap.ui.core.Fragment.byId("EmpFrag1", "idEmpName").getValue();

            if (sValue2 !== "") {
                sValue2 = sValue2.toUpperCase();
            }

            var aFilter = [];

            aFilter.push(new Filter("Pernr", FilterOperator.EQ, sValue1));
            aFilter.push(new Filter("Name", FilterOperator.Contains, sValue2));

            that.getView().getModel().read("/Pernrf4Set", {
                filters: aFilter,
                success: function (oData) {

                    if (oData.results.length > 0) {
                        var oModelPernr = new sap.ui.model.json.JSONModel();
                        that.getView().setModel(oModelPernr, "oModelPernr");
                        oModelPernr.setData(oData.results);
                        oModelPernr.updateBindings();
                        oModelPernr.refresh();
                        sap.ui.core.BusyIndicator.hide();

                    }

                },
                error: (that._fBackEndInvocationError)
            });



        },



    });

});